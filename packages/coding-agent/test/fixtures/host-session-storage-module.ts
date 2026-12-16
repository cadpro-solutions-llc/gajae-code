import { MemorySessionStorage, type SessionStorageWriter } from "../../src/session/session-storage";

/** Records which transcript paths the session host wrote and read through the host-supplied store. */
export class RecordingStorage extends MemorySessionStorage {
	readonly writtenPaths = new Set<string>();
	readonly readPaths = new Set<string>();

	override writeTextSync(filePath: string, content: string): void {
		this.writtenPaths.add(filePath);
		super.writeTextSync(filePath, content);
	}

	override async writeText(filePath: string, content: string): Promise<void> {
		this.writtenPaths.add(filePath);
		await super.writeText(filePath, content);
	}

	override openWriter(
		filePath: string,
		options?: { flags?: "a" | "w"; onError?: (error: Error) => void },
	): SessionStorageWriter {
		this.writtenPaths.add(filePath);
		return super.openWriter(filePath, options);
	}

	override readSnapshotSync(filePath: string) {
		this.readPaths.add(filePath);
		return super.readSnapshotSync(filePath);
	}
}

export const HOST_STORE_KEY = Symbol.for("gjc.test.hostSessionStorage");

export function createSessionStorage(): RecordingStorage {
	const holder = globalThis as unknown as Record<symbol, RecordingStorage | undefined>;
	holder[HOST_STORE_KEY] ??= new RecordingStorage();
	return holder[HOST_STORE_KEY];
}
