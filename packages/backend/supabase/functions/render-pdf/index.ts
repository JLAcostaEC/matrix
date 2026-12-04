import type { Font, GenerateProps } from "@pdfme/common";
import { generate } from "@pdfme/generator";
import { ellipse, image, line, rectangle, table, text } from "@pdfme/schemas";

const plugins = { ellipse, image, line, rectangle, table, text };
const inlinePdf = /^data:application\/pdf;base64,[a-z0-9+/]+=*$/i;
const inlineImage = /^data:image\/(png|jpeg);base64,[a-z0-9+/]+=*$/i;
const inlineFont = /^data:[\w.+/-]+;base64,([a-z0-9+/]+=*)$/i;

type RenderRequest = Pick<GenerateProps, "template" | "inputs"> & {
  fonts?: Record<
    string,
    { data: string; fallback?: boolean; subset?: boolean }
  >;
};

function decodeFonts(fonts: RenderRequest["fonts"]): Font | undefined {
  if (fonts === undefined) return undefined;

  return Object.fromEntries(
    Object.entries(fonts).map(([name, font]) => {
      const match = inlineFont.exec(font.data);
      if (!match) throw new Error("Fonts require inline base64 data URLs.");

      return [name, {
        ...font,
        data: Uint8Array.from(atob(match[1]), (char) => char.charCodeAt(0)),
      }];
    }),
  );
}

function validateAssets({ template, inputs }: RenderRequest) {
  const { basePdf, schemas } = template;
  if (typeof basePdf === "string" && !inlinePdf.test(basePdf)) {
    throw new Error("The base PDF requires an inline base64 PDF data URL.");
  }

  const staticSchemas = typeof basePdf === "object" && "staticSchema" in basePdf
    ? basePdf.staticSchema ?? []
    : [];

  for (const schema of [...schemas.flat(), ...staticSchemas]) {
    if (!Object.hasOwn(plugins, schema.type)) {
      throw new Error("The template contains an unsupported schema type.");
    }

    if (schema.type === "image") {
      const values = [
        schema.content,
        ...inputs.map((input) => input[schema.name]),
      ];
      if (values.some((value) => value && !inlineImage.test(value))) {
        throw new Error("Images require inline base64 PNG or JPEG data URLs.");
      }
    }
  }
}

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  let payload: RenderRequest;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Expected a JSON request body." }, {
      status: 400,
    });
  }

  try {
    if (
      !payload?.template || !Array.isArray(payload.inputs) ||
      !payload.inputs.length
    ) {
      return Response.json({
        error: "Expected a template and at least one input.",
      }, { status: 400 });
    }

    validateAssets(payload);
    const font = decodeFonts(payload.fonts);
    const start = performance.now();
    const pdf = await generate({
      template: payload.template,
      inputs: payload.inputs,
      options: { font },
      plugins,
    });
    const duration = performance.now() - start;

    return new Response(Uint8Array.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Server-Timing": `render;dur=${duration.toFixed(1)}`,
      },
    });
  } catch (error) {
    console.error(
      "PDF rendering failed",
      error instanceof Error ? error.message : String(error),
    );

    return Response.json({
      error: "Invalid or unsupported PDF render request.",
    }, { status: 422 });
  }
});
