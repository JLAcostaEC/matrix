# App

Give each standalone component in `src/lib` its own folder named after the component, including view components. Keep a component and its private subcomponents together in the same folder. Place component tests alongside the components they cover.

Define component-specific TypeScript types, including prop types, in a `types.ts` file in the same folder as the Svelte component. Use that file for types needed by any component or subcomponent in the folder. Import existing domain and shared types from their owning modules.
