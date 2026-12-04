import Bank from '#shared/assets/fluency-icons/icons8-bank.png';
import Basket from '#shared/assets/fluency-icons/icons8-basket.png';
import CheckOut from '#shared/assets/fluency-icons/icons8-checkout.png';
import ClosePane from '#shared/assets/fluency-icons/icons8-close-pane.png';
import CloudFolder from '#shared/assets/fluency-icons/icons8-cloud-folder.png';
import ComboChart from '#shared/assets/fluency-icons/icons8-combo-chart.png';
import Company from '#shared/assets/fluency-icons/icons8-empresa.png';
import Config from '#shared/assets/fluency-icons/icons8-config.png';
import Finance from '#shared/assets/fluency-icons/icons8-finance.png';
import GetHelp from '#shared/assets/fluency-icons/icons8-get-help.png';
import Home from '#shared/assets/fluency-icons/icons8-home.png';
import Invoice from '#shared/assets/fluency-icons/icons8-invoice.png';
import Ledger from '#shared/assets/fluency-icons/icons8-ledger.png';
import Management from '#shared/assets/fluency-icons/icons8-management.png';
import OpenBox from '#shared/assets/fluency-icons/icons8-open-box.png';
import SafeOk from '#shared/assets/fluency-icons/icons8-safe-ok.png';
import Trolley from '#shared/assets/fluency-icons/icons8-trolley.png';
import Warehouse from '#shared/assets/fluency-icons/icons8-warehouse.png';

// Todos los PNG de `#shared/assets/fluency-icons`, en un solo sitio.
//
// Quien necesite uno lo pide por nombre en vez de repetir el import y la ruta
// del fichero en cada módulo. Vite sigue procesando cada PNG por separado, así
// que la URL es la misma que si se importara a mano.
//
// El orden es alfabético a propósito: es la lista de lo que hay, no un menú.
// Si se añade un icono a la carpeta, se añade también aquí.

/** URL del PNG, ya resuelta por Vite. */
export type FluencyIcon = string;

export const FLUENCY_ICONS = {
	Bank,
	Basket,
	CheckOut,
	ClosePane,
	CloudFolder,
	ComboChart,
	Company,
	Config,
	Finance,
	GetHelp,
	Home,
	Invoice,
	Ledger,
	Management,
	OpenBox,
	SafeOk,
	Trolley,
	Warehouse
} satisfies Record<string, FluencyIcon>;

/** Los nombres disponibles: `'Bank' | 'Basket' | …` */
export type FluencyIconName = keyof typeof FLUENCY_ICONS;
