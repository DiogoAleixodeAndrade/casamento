/**
 * Geração de BR Code Pix estático (padrão EMV® QRCPS-MPM do Banco Central).
 * O valor e o identificador (txid) do pedido são embutidos no código.
 */
function field(id: string, value: string) {
  return id + value.length.toString().padStart(2, "0") + value;
}

function crc16(payload: string) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const clean = (s: string, max: number) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, "").trim().toUpperCase().slice(0, max);

export function normalizePixKey(key: string, type?: string | null) {
  const k = key.trim();
  if (type === "cpf" || type === "cnpj") return k.replace(/\D/g, "");
  if (type === "phone") {
    const d = k.replace(/\D/g, "");
    return d.startsWith("55") ? `+${d}` : `+55${d}`;
  }
  return k;
}

export function buildPixPayload(opts: {
  key: string; keyType?: string | null; name: string; city: string; amountCents: number; txid: string; description?: string;
}) {
  const gui = field("00", "br.gov.bcb.pix") + field("01", normalizePixKey(opts.key, opts.keyType)) +
    (opts.description ? field("02", clean(opts.description, 40)) : "");
  const txid = opts.txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const payload =
    field("00", "01") +
    field("26", gui) +
    field("52", "0000") +
    field("53", "986") +
    field("54", (opts.amountCents / 100).toFixed(2)) +
    field("58", "BR") +
    field("59", clean(opts.name, 25) || "RECEBEDOR") +
    field("60", clean(opts.city, 15) || "BRASIL") +
    field("62", field("05", txid)) +
    "6304";
  return payload + crc16(payload);
}
