/** localStorage kann gesperrt sein, zum Beispiel im privaten Modus. Dann läuft die Seite ohne Merken weiter. */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Absichtlich leer: Merken ist nur Komfort.
  }
}
