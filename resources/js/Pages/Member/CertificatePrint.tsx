import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Breadcrumb, Member, PageProps } from "@/types";
import { Head, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { ArrowLeft, Printer, Plus, Trash2, Save, CheckCircle } from "lucide-react";

export type CertificateType = "dedication" | "baptismal";

export type SavedCertificate = Partial<{
    id: number;
    child_name: string;
    born_at: string;
    born_on: string;
    father: string;
    mother: string;
    held_at: string;
    congregation: string;
    day: string;
    month: string;
    year: string;
    witnesses: string[];
    officiant_name: string;
    officiant_title: string;
}>;

type FormData = {
    childName: string;
    bornAt: string;
    bornOn: string;
    father: string;
    mother: string;
    heldAt: string;
    congregation: string;
    day: string;
    month: string;
    year: string;
    witnesses: string[];
    officiantName: string;
    officiantTitle: string;
};

type Props = {
    member?: Member;
    type: CertificateType;
    savedCertificate?: SavedCertificate;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fullName(m?: Member) {
    if (!m) return "";
    return [m.fname, m.mname, m.lname, m.suffix].filter(Boolean).join(" ");
}

function formatBirthDate(value?: string | null): string {
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

// ─── Build self-contained print HTML ─────────────────────────────────────────

function buildPrintHTML(form: FormData, type: CertificateType): string {
    const title = type === "dedication" ? "DEDICATION Certificate" : "BAPTISMAL Certificate";
    const bodyVerb = type === "dedication" ? "dedicated to the Lord" : "baptized";
    const bodyText =
        "Who acknowledge that God gave them this precious gift and that they are responsible in guiding this child in nurture of God.";
    const actionText = "This solemn act of dedication was held at";
    const verse =
        "His name was called JESUS; and they brought Him to Jerusalem, to present Him to the Lord. (Luke 2:21-22)";

    const blank = (val: string, w = "120px") =>
        `<span style="display:inline-block;min-width:${w};border-bottom:1.5px solid #374151;text-align:center;padding:0 4px;vertical-align:bottom;">${val || "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"}</span>`;

    const cols = form.witnesses.length <= 4 ? 2 : 3;
    const witnessRows: string[][] = [];
    for (let i = 0; i < form.witnesses.length; i += cols) {
        witnessRows.push(form.witnesses.slice(i, i + cols));
    }
    const witnessHTML = witnessRows.map(row => {
        const cells = row.map(w =>
            `<div style="flex:1;text-align:center;">
              <span style="display:block;border-bottom:2px solid #374151;min-height:24px;font-size:12.5px;color:#1a202c;width:100%;">${w || "&nbsp;"}</span>
              <div style="font-size:8px;text-transform:uppercase;letter-spacing:0.18em;color:#9ca3af;margin-top:2px;">Witness</div>
            </div>`
        ).join('<div style="width:32px;"></div>');
        return `<div style="display:flex;align-items:flex-end;justify-content:center;gap:0;width:100%;padding:0 32px;margin-bottom:12px;">${cells}</div>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${title}</title>
  <style>
    @page { margin: 0; size: A4 portrait; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 210mm; min-height: 297mm; font-family: Georgia, 'Times New Roman', serif; background: white; }
    .page { position: relative; width: 210mm; min-height: 297mm; background: white; overflow: hidden; }
    .border-outer { position: absolute; inset: 10px; border: 4px double #1e3a5f; pointer-events: none; z-index: 1; }
    .border-inner { position: absolute; inset: 16px; border: 1px solid rgba(30,58,95,0.25); pointer-events: none; z-index: 1; }
    .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); opacity: 0.035; pointer-events: none; z-index: 0; }
    .content { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 38px 64px 36px; gap: 9px; }
    .church-name { font-size: 21px; font-weight: bold; color: #1e3a5f; letter-spacing: 0.04em; }
    .church-addr { font-size: 9.5px; color: #1e4080; letter-spacing: 0.14em; text-transform: uppercase; margin-top: 3px; }
    .divider { width: 100%; display: flex; align-items: center; gap: 8px; margin: 3px 0; }
    .divider-line { flex: 1; height: 1px; background: rgba(30,58,95,0.35); }
    .divider-diamond { width: 8px; height: 8px; background: rgba(30,58,95,0.5); transform: rotate(45deg); }
    .cert-title { font-size: 27px; font-weight: bold; color: #1a202c; letter-spacing: 0.15em; text-transform: uppercase; }
    .certifies { font-size: 14px; color: #374151; font-weight: 600; letter-spacing: 0.05em; }
    .child-name { font-size: 25px; font-weight: bold; color: #1e3a5f; border-bottom: 2px solid rgba(30,58,95,0.5); padding-bottom: 3px; min-width: 300px; display: inline-block; line-height: 1.3; }
    .child-label { font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.18em; color: #9ca3af; margin-top: 2px; }
    .born-line { font-size: 12.5px; color: #374151; }
    .body-text { font-size: 11.5px; color: #4b5563; line-height: 1.65; padding: 0 20px; }
    .action-text { font-size: 11.5px; color: #4b5563; font-style: italic; }
    .church-held { font-size: 15.5px; font-weight: bold; color: #1a202c; text-transform: uppercase; letter-spacing: 0.1em; }
    .date-line { font-size: 12.5px; color: #374151; }
    .witnesses-label { font-size: 13px; font-weight: 600; color: #374151; letter-spacing: 0.05em; margin-bottom: 4px; }
    .officiant-name { border-bottom: 2px solid #374151; min-width: 200px; font-size: 13.5px; font-weight: bold; color: #1a202c; text-transform: uppercase; letter-spacing: 0.07em; padding-bottom: 2px; display: inline-block; }
    .officiant-label { font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.14em; color: #9ca3af; margin-top: 3px; }
    .verse { font-size: 9.5px; color: #9ca3af; font-style: italic; padding: 0 28px; line-height: 1.55; margin-top: 6px; }
  </style>
</head>
<body>
<div class="page">
  <div class="border-outer"></div>
  <div class="border-inner"></div>
  <div class="watermark">
    <svg viewBox="0 0 200 200" width="430" height="430" fill="#1e3a5f">
      <rect x="85" y="10" width="30" height="180"/>
      <rect x="30" y="60" width="140" height="30"/>
    </svg>
  </div>
  <div class="content">
    <div>
      <div class="church-name">Hinoba-an Baptist Church</div>
      <div class="church-addr">Barangay 2 Pob., Hinoba-an, Neg. Occ. 6114, Philippines</div>
    </div>
    <div class="divider"><div class="divider-line"></div><div class="divider-diamond"></div><div class="divider-line"></div></div>
    <div class="cert-title">${title}</div>
    <div class="certifies">This Certifies That</div>
    <div>
      <div class="child-name">${form.childName || "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"}</div>
      <div class="child-label">Name</div>
    </div>
    <div class="born-line">born at ${blank(form.bornAt, "140px")}&nbsp;&nbsp;on&nbsp;${blank(form.bornOn, "160px")}</div>
    <div style="font-size:12.5px;color:#4b5563;font-style:italic;">Was ${bodyVerb} by</div>
    <div style="display:flex;align-items:flex-end;justify-content:center;gap:20px;width:100%;padding:0 16px;">
      <div style="flex:1;text-align:center;">
        <span style="display:block;border-bottom:1.5px solid #374151;font-size:13.5px;font-weight:600;color:#1a202c;padding-bottom:2px;min-height:22px;">${form.father || "&nbsp;"}</span>
        <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.18em;color:#9ca3af;margin-top:2px;">Father</div>
      </div>
      <div style="font-size:12.5px;color:#6b7280;padding-bottom:22px;">and</div>
      <div style="flex:1;text-align:center;">
        <span style="display:block;border-bottom:1.5px solid #374151;font-size:13.5px;font-weight:600;color:#1a202c;padding-bottom:2px;min-height:22px;">${form.mother || "&nbsp;"}</span>
        <div style="font-size:8.5px;text-transform:uppercase;letter-spacing:0.18em;color:#9ca3af;margin-top:2px;">Mother</div>
      </div>
    </div>
    <div class="body-text">${bodyText}</div>
    <div class="action-text">${actionText}</div>
    <div class="church-held">${form.heldAt || "Hinoba-an Baptist Church"}</div>
    ${form.congregation ? `<div style="font-size:11.5px;color:#4b5563;">of ${blank(form.congregation, "180px")}</div>` : ""}
    <div class="date-line">On this ${blank(form.day, "50px")} day of ${blank(form.month, "100px")}, ${blank(form.year, "60px")}</div>
    <div class="divider" style="margin:4px 0;"><div class="divider-line" style="background:rgba(30,58,95,0.18);"></div><div class="divider-diamond" style="width:6px;height:6px;background:rgba(30,58,95,0.28);"></div><div class="divider-line" style="background:rgba(30,58,95,0.18);"></div></div>
    <div class="witnesses-label">Witnesses:</div>
    ${witnessHTML}
    <div style="text-align:center;margin-top:10px;">
      <div class="officiant-name">${form.officiantName || "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"}</div>
      <div class="officiant-label">${form.officiantTitle || "Officiating Minister"}</div>
    </div>
    <div class="verse">&ldquo;${verse}&rdquo;</div>
  </div>
</div>
</body>
</html>`;
}

// ─── Input / Label helpers ────────────────────────────────────────────────────

const inputCls =
    "w-full rounded-lg border border-sky-100 dark:border-slate-600 bg-white dark:bg-slate-700/50 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400";
const labelCls =
    "block text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label className={labelCls}>{label}</label>
            {children}
        </div>
    );
}

// ─── Live screen preview ──────────────────────────────────────────────────────

function CertificatePreview({ form, type }: { form: FormData; type: CertificateType }) {
    const title = type === "dedication" ? "DEDICATION Certificate" : "BAPTISMAL Certificate";
    const bodyVerb = type === "dedication" ? "dedicated to the Lord" : "baptized";
    const bodyText = type === "dedication"
        ? "Who acknowledge that God gave them this precious gift and that they are responsible in guiding this child in nurture of God."
        : "Who acknowledge that they are responsible in walking alongside this child in the nurture and admonition of the Lord.";
    const actionText = type === "dedication"
        ? "This solemn act of dedication was held at"
        : "This act of baptism was administered at";
    const verse = type === "dedication"
        ? "His name was called JESUS; and they brought Him to Jerusalem, to present Him to the Lord. (Luke 2:21-22)"
        : "We were therefore buried with him through baptism into death in order that, just as Christ was raised from the dead... we too may live a new life. (Romans 6:4)";

    const UL = ({ val, w = "min-w-[110px]" }: { val: string; w?: string }) => (
        <span className={`inline-block border-b border-gray-600 ${w} text-center px-1 align-bottom`}>
            {val || <span className="opacity-0">x</span>}
        </span>
    );

    const cols = form.witnesses.length <= 4 ? 2 : 3;
    const witnessRows: string[][] = [];
    for (let i = 0; i < form.witnesses.length; i += cols) {
        witnessRows.push(form.witnesses.slice(i, i + cols));
    }

    return (
        <div className="relative w-[700px] min-h-[990px] bg-white overflow-hidden shadow-xl"
            style={{ fontFamily: "'Georgia', serif" }}>
            <div className="absolute inset-2 border-4 border-double border-blue-900 pointer-events-none z-10" />
            <div className="absolute inset-4 border border-blue-400/25 pointer-events-none z-10" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.035]">
                <svg viewBox="0 0 200 200" className="w-[440px] h-[440px]" fill="#1e3a5f">
                    <rect x="85" y="10" width="30" height="180" /><rect x="30" y="60" width="140" height="30" />
                </svg>
            </div>
            <div className="relative z-20 flex flex-col items-center px-14 pt-8 pb-10 gap-2.5 text-center">
                <p className="text-[20px] font-bold text-blue-900 tracking-wide">Hinoba-an Baptist Church</p>
                <p className="text-[9px] text-blue-800 tracking-widest uppercase">Barangay 2 Pob., Hinoba-an, Neg. Occ. 6114, Philippines</p>
                <div className="w-full flex items-center gap-2 my-0.5">
                    <div className="flex-1 h-px bg-blue-900/35" /><div className="w-2 h-2 rotate-45 bg-blue-900/50" /><div className="flex-1 h-px bg-blue-900/35" />
                </div>
                <h1 className="text-[27px] font-bold text-gray-800 tracking-widest uppercase">{title}</h1>
                <p className="text-[13px] text-gray-700 font-semibold tracking-wide">This Certifies That</p>
                <div>
                    <p className="text-[24px] font-bold text-blue-900 border-b-2 border-blue-800/50 pb-1 min-w-[280px] leading-tight">
                        {form.childName || <span className="opacity-20">Full Name</span>}
                    </p>
                    <p className="text-[9px] uppercase tracking-widest text-gray-400 mt-0.5">Name</p>
                </div>
                <p className="text-[12px] text-gray-700">born at <UL val={form.bornAt} w="min-w-[120px]" /> on <UL val={form.bornOn} w="min-w-[140px]" /></p>
                <p className="text-[12px] text-gray-600 italic">Was {bodyVerb} by</p>
                <div className="flex items-end justify-center gap-5 w-full px-4">
                    <div className="flex-1 text-center">
                        <p className="border-b border-gray-600 font-semibold text-[13px] text-gray-800 pb-0.5 min-h-[20px]">{form.father}</p>
                        <p className="text-[9px] uppercase tracking-widest text-gray-400 mt-0.5">Father</p>
                    </div>
                    <p className="text-[12px] text-gray-500 pb-5">and</p>
                    <div className="flex-1 text-center">
                        <p className="border-b border-gray-600 font-semibold text-[13px] text-gray-800 pb-0.5 min-h-[20px]">{form.mother}</p>
                        <p className="text-[9px] uppercase tracking-widest text-gray-400 mt-0.5">Mother</p>
                    </div>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed px-4">{bodyText}</p>
                <p className="text-[11px] text-gray-600 italic">{actionText}</p>
                <p className="text-[15px] font-bold text-gray-800 uppercase tracking-widest">{form.heldAt || "Hinoba-an Baptist Church"}</p>
                {form.congregation && <p className="text-[11px] text-gray-600">of <UL val={form.congregation} w="min-w-[150px]" /></p>}
                <p className="text-[12px] text-gray-700">
                    On this <UL val={form.day} w="min-w-[38px]" /> day of <UL val={form.month} w="min-w-[85px]" />, <UL val={form.year} w="min-w-[48px]" />
                </p>
                <div className="w-full flex items-center gap-2">
                    <div className="flex-1 h-px bg-blue-900/18" /><div className="w-1.5 h-1.5 rotate-45 bg-blue-900/28" /><div className="flex-1 h-px bg-blue-900/18" />
                </div>
                <p className="text-[12px] font-semibold text-gray-700">Witnesses:</p>
                <div className="w-full space-y-3 px-8">
                    {witnessRows.map((row, ri) => (
                        <div key={ri} className="flex items-end justify-center gap-8">
                            {row.map((w, ci) => (
                                <div key={ci} className="flex-1 text-center">
                                    <p className="border-b-2 border-gray-600 text-[12px] text-gray-800 pb-0.5 min-h-[22px]">{w}</p>
                                    <p className="text-[8px] uppercase tracking-widest text-gray-400 mt-0.5">Witness</p>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="text-center mt-2">
                    <p className="border-b-2 border-gray-600 inline-block min-w-[180px] font-bold text-[13px] text-gray-800 pb-0.5 uppercase tracking-wide">{form.officiantName}</p>
                    <p className="text-[9px] uppercase tracking-widest text-gray-400 mt-0.5">{form.officiantTitle || "Officiating Minister"}</p>
                </div>
                <p className="text-[9.5px] text-gray-400 italic px-6 mt-2 leading-relaxed">&ldquo;{verse}&rdquo;</p>
            </div>
        </div>
    );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function CertificatePrint({ member, type, savedCertificate }: Props) {
    const title = type === "dedication" ? "Dedication Certificate" : "Baptismal Certificate";
    const breadcrumbs: Breadcrumb[] = [
        { title: "Members", href: "/admin/members" },
        { title: title },
    ];
    const [zoom, setZoom] = useState(0.62);
    const { props } = usePage<PageProps & { flash?: { success?: string } }>();
    const flashSuccess = props.flash?.success;

    const [showPreview, setShowPreview] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState<FormData>({
        childName: savedCertificate?.child_name ?? fullName(member),
        bornAt: savedCertificate?.born_at ?? member?.location ?? "",
        bornOn: savedCertificate?.born_on ?? (member?.bday ? formatBirthDate(member.bday) : ""),
        father: savedCertificate?.father ?? member?.father ?? "",
        mother: savedCertificate?.mother ?? member?.mother ?? "",
        heldAt: savedCertificate?.held_at ?? "Hinoba-an Baptist Church",
        congregation: savedCertificate?.congregation ?? "",
        day: savedCertificate?.day ?? "",
        month: savedCertificate?.month ?? "",
        year: savedCertificate?.year ?? new Date().getFullYear().toString(),
        witnesses: savedCertificate?.witnesses ?? ["", ""],
        officiantName: savedCertificate?.officiant_name ?? "Ptr. Daniel T. Salcedo",
        officiantTitle: savedCertificate?.officiant_title ?? "Officiating Minister",
    });

    const set = (key: keyof FormData) =>
        (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm(f => ({ ...f, [key]: e.target.value }));

    const setWitness = (i: number, val: string) =>
        setForm(f => {
            const witnesses = [...f.witnesses];
            witnesses[i] = val;
            return { ...f, witnesses };
        });

    const addWitness = () =>
        setForm(f => ({ ...f, witnesses: [...f.witnesses, ""] }));

    const removeWitness = (i: number) =>
        setForm(f => {
            const witnesses = f.witnesses.filter((_, idx) => idx !== i);
            return { ...f, witnesses: witnesses.length ? witnesses : [""] };
        });

    const handleSave = () => {
        setSaving(true);
        router.post(
            "/admin/certificates",
            {
                member_id: member?.id ?? null,
                type,
                child_name: form.childName,
                born_at: form.bornAt,
                born_on: form.bornOn,
                father: form.father,
                mother: form.mother,
                held_at: form.heldAt,
                congregation: form.congregation,
                day: form.day,
                month: form.month,
                year: form.year,
                witnesses: form.witnesses,
                officiant_name: form.officiantName,
                officiant_title: form.officiantTitle,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            }
        );
    };

    const handlePrint = () => {
        const win = window.open("", "_blank", "width=850,height=650");
        if (!win) {
            alert("Please allow popups for this site to enable printing.");
            return;
        }
        win.document.open();
        win.document.write(buildPrintHTML(form, type));
        win.document.close();
        win.onload = () => { win.focus(); win.print(); };
        setTimeout(() => { try { win.focus(); win.print(); } catch (_) { } }, 800);
    };

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title={title} />

            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.visit("/admin/members")}
                        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Members
                    </button>
                    <span className="text-gray-300 dark:text-gray-600">/</span>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
                </div>

                {/* Flash success banner */}
                {flashSuccess && (
                    <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle className="w-4 h-4 shrink-0" />
                        {flashSuccess}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* ── Form ── */}
                    <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/40 dark:bg-slate-700/20 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Certificate Details</h2>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Fill in the fields — the preview updates live.</p>
                            </div>
                            {savedCertificate?.id && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle className="w-3 h-3" />
                                    Saved
                                </span>
                            )}
                        </div>

                        <div className="p-6 space-y-4">
                            <Field label="Child's Full Name">
                                <input value={form.childName} onChange={set("childName")} placeholder="e.g. Juan dela Cruz" className={inputCls} />
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Born at (Place)">
                                    <input value={form.bornAt} onChange={set("bornAt")} placeholder="City / Municipality" className={inputCls} />
                                </Field>
                                <Field label="Born on (Date)">
                                    <input value={form.bornOn} onChange={set("bornOn")} placeholder="e.g. January 1, 2020" className={inputCls} />
                                </Field>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Father's Name">
                                    <input value={form.father} onChange={set("father")} placeholder="Father's full name" className={inputCls} />
                                </Field>
                                <Field label="Mother's Name">
                                    <input value={form.mother} onChange={set("mother")} placeholder="Mother's full name" className={inputCls} />
                                </Field>
                            </div>

                            <Field label="Held at (Church)">
                                <input value={form.heldAt} onChange={set("heldAt")} placeholder="Church name" className={inputCls} />
                            </Field>

                            <Field label="of (Congregation)">
                                <input value={form.congregation} onChange={set("congregation")} placeholder="e.g. Southern Baptist Convention" className={inputCls} />
                            </Field>

                            <div className="grid grid-cols-3 gap-4">
                                <Field label="Day">
                                    <input value={form.day} onChange={set("day")} placeholder="e.g. 5th" className={inputCls} />
                                </Field>
                                <Field label="Month">
                                    <input value={form.month} onChange={set("month")} placeholder="e.g. January" className={inputCls} />
                                </Field>
                                <Field label="Year">
                                    <input value={form.year} onChange={set("year")} placeholder="e.g. 2025" className={inputCls} />
                                </Field>
                            </div>

                            {/* ── Dynamic Witnesses ── */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className={labelCls}>
                                        Witnesses
                                        <span className="ml-1.5 normal-case font-normal text-gray-400">
                                            ({form.witnesses.length})
                                        </span>
                                    </label>
                                    <button type="button" onClick={addWitness}
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Witness
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {form.witnesses.map((w, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <span className="text-xs text-gray-400 dark:text-gray-500 w-5 text-right shrink-0">{i + 1}.</span>
                                            <input
                                                value={w}
                                                onChange={e => setWitness(i, e.target.value)}
                                                placeholder={`Witness ${i + 1} full name`}
                                                className={inputCls}
                                            />
                                            <button type="button" onClick={() => removeWitness(i)}
                                                disabled={form.witnesses.length <= 1}
                                                className="shrink-0 p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                                title="Remove witness">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={addWitness}
                                    className="mt-2 w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-sky-200 dark:border-slate-600 py-2 text-xs font-medium text-gray-400 dark:text-gray-500 hover:border-indigo-300 hover:text-indigo-500 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-all">
                                    <Plus className="w-3.5 h-3.5" />
                                    Add another witness
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Officiating Minister">
                                    <input value={form.officiantName} onChange={set("officiantName")} placeholder="Full name" className={inputCls} />
                                </Field>
                                <Field label="Title / Role">
                                    <input value={form.officiantTitle} onChange={set("officiantTitle")} placeholder="e.g. Officiating Minister" className={inputCls} />
                                </Field>
                            </div>

                            {/* ── Action buttons ── */}
                            <div className="flex items-center gap-3 pt-2 border-t border-sky-100 dark:border-slate-700/50">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? "Saving…" : savedCertificate?.id ? "Update" : "Save"}
                                </button>
                                <button
                                    onClick={handlePrint}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                >
                                    <Printer className="w-4 h-4" />
                                    Print
                                </button>
                                <button
                                    onClick={() => setShowPreview(p => !p)}
                                    className="inline-flex items-center gap-2 rounded-xl border border-sky-100 dark:border-slate-600 bg-white dark:bg-slate-700/50 px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-all lg:hidden"
                                >
                                    {showPreview ? "Hide" : "Show"} Preview
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── Live Preview ── */}
                    <div className={`${showPreview ? "block" : "hidden"} lg:block`}>
                        <div className="sticky top-6">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                                    Live Preview
                                </p>
                                {/* Zoom controls */}
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setZoom(z => Math.max(0.3, parseFloat((z - 0.1).toFixed(1))))}
                                        className="w-6 h-6 flex items-center justify-center rounded-md border border-sky-100 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-gray-500 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-slate-700 text-sm font-bold transition-all disabled:opacity-30"
                                        disabled={zoom <= 0.3}
                                    >
                                        −
                                    </button>
                                    <span className="text-xs font-medium text-gray-400 dark:text-gray-500 w-10 text-center tabular-nums">
                                        {Math.round(zoom * 100)}%
                                    </span>
                                    <button
                                        onClick={() => setZoom(z => Math.min(1, parseFloat((z + 0.1).toFixed(1))))}
                                        className="w-6 h-6 flex items-center justify-center rounded-md border border-sky-100 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-gray-500 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-slate-700 text-sm font-bold transition-all disabled:opacity-30"
                                        disabled={zoom >= 1}
                                    >
                                        +
                                    </button>
                                    <button
                                        onClick={() => setZoom(0.62)}
                                        className="text-xs font-medium text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors px-1"
                                        title="Reset zoom"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>
                            <div className="rounded-xl border border-sky-100 dark:border-slate-700/50 shadow-sm bg-gray-100 dark:bg-slate-900 p-4 overflow-auto">
                                <div
                                    style={{
                                        width: 700 * zoom,
                                        height: 990 * zoom,
                                        overflow: "hidden",
                                        transition: "width 0.2s, height 0.2s",
                                    }}
                                >
                                    <div style={{ width: 700, transformOrigin: "top left", transform: `scale(${zoom})`, transition: "transform 0.2s" }}>
                                        <CertificatePreview form={form} type={type} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
