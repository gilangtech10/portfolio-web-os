"use client";

import { useRef, useState, type ReactNode } from "react";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { Fold } from "../../mobile/List";
import type { Mode } from "./letters";
import { secretLink } from "./link";
import { BLOCK, CipherError, MAX_FILE, ROUNDS, aesDecrypt, aesEncrypt, isLocked, lockFile, unlockFile, type AesResult, type Block, type NamedFile } from "./modern";
import { Big, Choice, Direction, Message, Note, Panel, Result, TextLine, resultButton, save, useCopy } from "./parts";
import { sample, useLab } from "./tools";
import { t } from "@/lib/i18n";

const MOST_BLOCKS = 6;
const noCrypto = () => t("This browser can't run AES here. It needs a secure (https) page.", "Browser ini tidak bisa menjalankan AES di sini. Perlu halaman yang aman (https).");
const wordsFor = (e: unknown) => (e instanceof CipherError ? e.message : noCrypto());

export function PasswordField({ value, onChange, label = "Password" }: { value: string; onChange: (v: string) => void; label?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <TextLine
      label={label}
      value={value}
      onChange={onChange}
      type={shown ? "text" : "password"}
      placeholder={t("Do not reuse a real password", "Jangan gunakan password asli Anda")}
      side={
        <button type="button" aria-label={t("Show password", "Tampilkan password")} aria-pressed={shown} onClick={() => setShown(!shown)} className={`grid size-10 place-items-center rounded-full active:opacity-50 ${shown ? "text-accent" : "text-muted"}`}>
          <I.eye size={20} />
        </button>
      }
    />
  );
}

export function Aes() {
  const [what, setWhat] = useState<"text" | "file">("text");
  return (
    <>
      <Choice
        label={t("What to lock", "Yang dikunci")}
        value={what}
        onChange={setWhat}
        options={[
          { value: "text", label: t("Text", "Teks") },
          { value: "file", label: "File" },
        ]}
      />
      {what === "text" ? <TextLock /> : <FileLock />}
    </>
  );
}

/* ───────────────────────── Text ───────────────────────── */

function TextLock() {
  // A secret that came with a link is waiting to be opened.
  const received = useLab((s) => s.received);
  const [mode, setMode] = useState<Mode>(received ? "decrypt" : "encrypt");
  const [text, setText] = useState(() => received ?? useLab.getState().message ?? sample());
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<AesResult | null>(null);
  const [error, setError] = useState("");
  const [copied, copy] = useCopy();
  /** Goes up with every change, so a slow run can't show up under text it doesn't belong to. */
  const turn = useRef(0);

  // Another link was opened while this was on screen.
  const [seen, setSeen] = useState(received);
  if (received && received !== seen) {
    setSeen(received);
    setMode("decrypt");
    setText(received);
    setDone(null);
    setError("");
  }

  const change = (set: () => void) => {
    turn.current++;
    set();
    setDone(null);
    setError("");
    setBusy(false);
  };

  async function run() {
    if (!text || !password || busy) return;
    const mine = ++turn.current;
    setBusy(true);
    setError("");
    try {
      const result = await (mode === "encrypt" ? aesEncrypt : aesDecrypt)(text, password);
      if (mine !== turn.current) return;
      haptic(12);
      setDone(result);
    } catch (e) {
      if (mine !== turn.current) return;
      setDone(null);
      setError(wordsFor(e));
    }
    setBusy(false);
  }

  const link = done && mode === "encrypt" ? secretLink(done.output) : "";
  const send = async () => {
    if (!navigator.share) return copy(link);
    try {
      await navigator.share({ title: t("A secret message", "Pesan rahasia"), url: link });
    } catch {
      // Put away without choosing anything.
    }
  };

  return (
    <>
      {received && mode === "decrypt" && text === received && (
        <div className="flex items-center gap-3.5 rounded-[22px] bg-accent p-4 text-accent-ink" role="status">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/25">
            <I.mail size={22} />
          </span>
          <p className="text-[15.5px] leading-snug font-semibold">{t("You have received an encrypted message. Enter the password provided by the sender to read it.", "Anda menerima pesan terenkripsi. Masukkan password dari pengirim untuk membacanya.")}</p>
        </div>
      )}
      <Direction
        mode={mode}
        onChange={(to) => {
          if (to === mode) return;
          change(() => {
            setText(done ? done.output : to === "encrypt" ? (useLab.getState().message ?? sample()) : "");
            setMode(to);
          });
        }}
      />
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <Message
          title={mode === "encrypt" ? t("Message", "Pesan") : t("Secret text", "Teks rahasia")}
          value={text}
          onChange={(v) =>
            change(() => {
              setText(v);
              if (mode === "encrypt") useLab.setState({ message: v });
            })
          }
          placeholder={mode === "encrypt" ? undefined : t("Paste a secret text from this app…", "Tempel teks rahasia dari app ini…")}
        />
        <div className="space-y-4">
          <Panel>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run();
              }}
              className="space-y-3"
            >
              <PasswordField value={password} onChange={(v) => change(() => setPassword(v))} />
              <div className="flex">
                <Big type="submit" disabled={!text || !password || busy}>
                  <I.lock size={17} /> {busy ? t("Working…", "Memproses…") : mode === "encrypt" ? t("Encrypt", "Enkripsi") : t("Decrypt", "Dekripsi")}
                </Big>
              </div>
            </form>
          </Panel>
          <Result
            title={mode === "encrypt" ? t("Secret text", "Teks rahasia") : t("Message", "Pesan")}
            value={done?.output ?? ""}
            error={error}
            file={`aes-${mode === "encrypt" ? "secret" : "message"}.txt`}
            empty={busy ? t("Working…", "Memproses…") : t("Enter a password to begin.", "Masukkan password untuk mulai.")}
            more={
              link && (
                <button onClick={() => void send()} className={resultButton}>
                  {copied === link ? <I.check size={16} strokeWidth={2.6} /> : <I.send size={16} />} {copied === link ? t("Link copied", "Link disalin") : t("Send as link", "Kirim lewat link")}
                </button>
              )
            }
          />
        </div>
      </div>
      {link && (
        <Note>
          {t(
            "The link contains only the encrypted message. Share the password with the recipient through a separate channel. The part after the # is not sent to a server.",
            "Link hanya berisi pesan terenkripsi. Sampaikan password kepada penerima melalui saluran terpisah. Bagian setelah tanda # tidak dikirim ke server.",
          )}
        </Note>
      )}
      {done && <Inside result={done} mode={mode} />}
    </>
  );
}

const hex = (n: number) => n.toString(16).padStart(2, "0");

function Bytes({ label, bytes, pad = 0, strong }: { label: string; bytes: Uint8Array; pad?: number; strong?: boolean }) {
  return (
    <div>
      {label && <div className="mb-1 text-[12.5px] font-medium text-muted">{label}</div>}
      <div className="selectable grid grid-cols-8 gap-[3px] text-center font-mono text-[13px] @2xl:grid-cols-16">
        {[...bytes].map((b, i) => (
          <span key={i} className={`rounded-md py-1 ${i >= bytes.length - pad ? "bg-[#ff9f0a]/30 text-fg" : strong ? "bg-accent/18 font-semibold text-fg" : "bg-black/[.05] text-fg/85 dark:bg-white/10"}`}>
            {hex(b)}
          </span>
        ))}
      </div>
    </div>
  );
}

function BlockSteps({ b, i, mode }: { b: Block; i: number; mode: Mode }) {
  const plain = <Bytes key="p" label={b.pad === BLOCK ? t("Only padding", "Hanya padding") : t("Message", "Pesan")} bytes={b.plain} pad={b.pad} strong={mode === "decrypt"} />;
  const mix = <Bytes key="m" label={i ? t(`⊕ mixed with block ${i}`, `⊕ dicampur dengan blok ${i}`) : t("⊕ mixed with the IV", "⊕ dicampur dengan IV")} bytes={b.mix} />;
  const secret = <Bytes key="s" label={t("Secret", "Rahasia")} bytes={b.cipher} strong={mode === "encrypt"} />;
  const rounds = (
    <div key="r" className="text-[13px] font-medium text-accent">
      ↓ {mode === "encrypt" ? t("14 rounds of AES with the key", "14 putaran AES dengan kuncinya") : t("14 rounds backwards, with the same key", "14 putaran mundur, dengan kunci yang sama")}
    </div>
  );
  return (
    <div className="space-y-2.5 rounded-2xl bg-black/[.03] p-3 dark:bg-white/5">
      <div className="text-[14px] font-semibold text-fg">
        {t("Block", "Blok")} {i + 1}
      </div>
      {mode === "encrypt" ? [plain, mix, rounds, secret] : [secret, rounds, mix, plain]}
    </div>
  );
}

/** What just happened, with the real bytes. */
function Inside({ result, mode }: { result: AesResult; mode: Mode }) {
  const more = result.blocks.length - MOST_BLOCKS;
  const times = ROUNDS.toLocaleString(t("en-US", "id-ID"));
  const parts: { title: string; sub: string; body: ReactNode }[] = [
    {
      title: t("Password into key", "Password menjadi kunci"),
      sub: t(`Hashed ${times} times`, `Di-hash ${times} kali`),
      body: (
        <div className="space-y-3">
          <p>{t("PBKDF2 repeatedly combines the password with a random salt, which slows down password guessing. The result is the 256-bit encryption key.", "PBKDF2 menggabungkan password dengan salt acak secara berulang, sehingga penebakan password menjadi lambat. Hasilnya adalah kunci enkripsi 256 bit.")}</p>
          <Bytes label="Salt" bytes={result.salt} />
          <Bytes label={t("Key", "Kunci")} bytes={result.key} strong />
        </div>
      ),
    },
    {
      title: mode === "encrypt" ? t("Blocks into secrets", "Blok menjadi rahasia") : t("Secrets into blocks", "Rahasia menjadi blok"),
      sub: t(`${result.blocks.length} blocks of 16 bytes`, `${result.blocks.length} blok berisi 16 byte`),
      body: (
        <div className="space-y-3">
          <p>
            {t(
              "Each block is combined with the previous encrypted block, and the first block with a random IV. Identical blocks therefore produce different results. The orange bytes are padding for the last block.",
              "Setiap blok digabungkan dengan blok terenkripsi sebelumnya, dan blok pertama dengan IV acak. Dengan demikian, blok yang sama menghasilkan keluaran berbeda. Byte oranye adalah padding untuk blok terakhir.",
            )}
          </p>
          {result.blocks.slice(0, MOST_BLOCKS).map((b, i) => (
            <BlockSteps key={i} b={b} i={i} mode={mode} />
          ))}
          {more > 0 && <p>{t(`And ${more} more.`, `Dan ${more} lagi.`)}</p>}
        </div>
      ),
    },
  ];
  return (
    <section className="@container overflow-hidden rounded-[22px] bg-(--cell)">
      {parts.map((p, i) => (
        <Fold key={p.title} title={`${i + 1}. ${p.title}`} sub={p.sub}>
          {p.body}
        </Fold>
      ))}
    </section>
  );
}

/* ───────────────────────── Files ───────────────────────── */

const sizeOf = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);

function FileLock() {
  const [file, setFile] = useState<File | null>(null);
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState<NamedFile | null>(null);
  const [over, setOver] = useState(false);

  const take = async (f: File | undefined) => {
    if (!f) return;
    setReady(null);
    setError(f.size > MAX_FILE ? t("That file is too large. The limit is 50 MB.", "File itu terlalu besar. Batasnya 50 MB.") : "");
    if (f.size > MAX_FILE) return setFile(null);
    setLocked(isLocked(new Uint8Array(await f.slice(0, 8).arrayBuffer())));
    setFile(f);
  };
  const run = async () => {
    if (!file || !password || busy) return;
    setBusy(true);
    setError("");
    setReady(null);
    try {
      setReady(await (locked ? unlockFile : lockFile)(file, password));
      haptic(12);
    } catch (e) {
      setError(wordsFor(e));
    }
    setBusy(false);
  };

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void take(e.dataTransfer.files[0]);
          }}
          className={`flex min-h-[190px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed bg-(--cell) p-5 text-center transition focus-within:border-accent active:opacity-70 ${over ? "border-accent" : "border-line-strong"}`}
        >
          <input type="file" className="sr-only" onChange={(e) => void take(e.target.files?.[0])} />
          <span className="grid size-14 place-items-center rounded-full bg-accent/15 text-accent">{file && locked ? <I.lock size={26} /> : <I.file size={26} />}</span>
          <span className="max-w-full truncate text-[17px] font-semibold text-fg">{file?.name ?? t("Choose a file", "Pilih file")}</span>
          <span className="text-[14px] text-muted">{file ? `${sizeOf(file.size)} · ${locked ? t("locked", "terkunci") : t("not locked", "tidak terkunci")}` : t("A photo, a PDF, anything up to 50 MB", "Foto, PDF, apa saja sampai 50 MB")}</span>
        </label>
        <Panel>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run();
            }}
            className="space-y-3"
          >
            <PasswordField
              value={password}
              onChange={(v) => {
                setPassword(v);
                setReady(null);
                setError("");
              }}
            />
            <div className="flex">
              <Big type="submit" disabled={!file || !password || busy}>
                <I.lock size={17} /> {busy ? t("Working…", "Memproses…") : locked ? t("Unlock file", "Buka kunci file") : t("Lock file", "Kunci file")}
              </Big>
            </div>
            {error && (
              <p role="alert" className="text-[14.5px] text-[#d92d20] dark:text-[#ff6961]">
                {error}
              </p>
            )}
          </form>
        </Panel>
      </div>
      {ready && (
        <div className="flex items-center gap-3 rounded-[22px] bg-[linear-gradient(160deg,#2f3350,#15172a)] p-4 text-white">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#34c759]">
            <I.check size={22} strokeWidth={3} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16px] font-semibold">{ready.name}</span>
            <span className="block text-[13.5px] text-white/65">{sizeOf(ready.blob.size)}</span>
          </span>
          <button onClick={() => save(ready.blob, ready.name)} className={resultButton}>
            <I.download size={16} /> {t("Save", "Simpan")}
          </button>
        </div>
      )}
      <Note>{t("The file is processed on this device and is not uploaded. It is encrypted with AES-256-GCM, which also detects any change to the content. If the password is lost, the file cannot be recovered.", "File diproses di perangkat ini dan tidak diunggah. File dienkripsi dengan AES-256-GCM, yang juga mendeteksi perubahan pada isinya. Jika password hilang, file tidak dapat dipulihkan.")}</Note>
    </>
  );
}
