declare global {
	namespace App {
		interface PageData {
			startup?: Promise<unknown>;
		}
	}
}

export {};
