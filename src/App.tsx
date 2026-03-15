import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

// ─── Config ──────────────────────────────────────────────────────────────────
const CONFIG = {
  API_BASE: "http://localhost:8080/api/v1/admin",
  CHAIN_ID: 11155111,
  SAFE_ADDRESS: "0x1B9c59D6E741177c199942b24ce89E26B92e13aE",
  STAKING_CONTRACT: "0xf2acd7072DED082fE980Cc0956fa8B6FC740686D",
  TOKENS: {
    USDC:  { address: "0xb7a1D0338891387d33EE881e7Fa2B4E3120a750c", decimals: 6, color: "#2775CA" },
    USDT:  { address: "0xD4f6A4a1148d8110E42F94792e45fF37381e0601", decimals: 6, color: "#26A17B" },
    PYUSD: { address: "0xD6628F6beF14EFd46562F7d7F90b2A7B6B33F026", decimals: 6, color: "#0070BA" },
  },
  SAFE_OWNERS: [
    "0xe3a4072cfBc3Ac7A1Ba6A8b88CF78824E0f9B21e",
    "0x037F07345aE283E6019A645dbfeBa97308BB1be9",
    "0x7b96F01f2782A9b182f55B811A25bdd18F88aad8",
    "0x7c2e23e1BEc2733Fe22FfFfd4B27b95001379949",
  ],
  PANAMA_ADDRESS: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  THRESHOLD: 2,
};

const STATUS_CONFIG = {
  pending:   { label: "Awaiting Signatures", color: "#F59E0B", bg: "rgba(245,158,11,0.1)", dot: "#F59E0B" },
  signed:    { label: "Ready to Execute",    color: "#3B82F6", bg: "rgba(59,130,246,0.1)", dot: "#3B82F6" },
  executing: { label: "Executing",           color: "#8B5CF6", bg: "rgba(139,92,246,0.1)", dot: "#8B5CF6" },
  executed:  { label: "Executed",            color: "#10B981", bg: "rgba(16,185,129,0.1)", dot: "#10B981" },
  failed:    { label: "Failed",              color: "#EF4444", bg: "rgba(239,68,68,0.1)",  dot: "#EF4444" },
};

// ─── API ─────────────────────────────────────────────────────────────────────
const api = {
  async get(path) {
    const r = await fetch(CONFIG.API_BASE + path);
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  },
  async post(path, body) {
    const r = await fetch(CONFIG.API_BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({ error: r.statusText }));
      throw new Error(err.error || r.statusText);
    }
    return r.json();
  },
};

// ─── Wallet Hook ──────────────────────────────────────────────────────────────
function useWallet() {
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  const isOwner = address && CONFIG.SAFE_OWNERS.some(o => o.toLowerCase() === address.toLowerCase());

  const connect = async () => {
    if (!window.ethereum) { setError("MetaMask not found"); return; }
    setConnecting(true);
    setError(null);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      setAddress(accounts[0]);
      setChainId(Number(network.chainId));
    } catch (e) { setError(e.message); }
    finally { setConnecting(false); }
  };

  const signHash = async (safeTxHash) => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    // Sign raw bytes of the hash (Safe expects this format)
    const signature = await signer.signMessage(ethers.getBytes(safeTxHash));
    return signature;
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accs) => setAddress(accs[0] || null));
      window.ethereum.on("chainChanged", (id) => setChainId(parseInt(id, 16)));
    }
  }, []);

  return { address, chainId, connecting, error, isOwner, connect, signHash };
}

// ─── Components ───────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{
      width: 18, height: 18,
      border: "2px solid rgba(255,255,255,0.2)",
      borderTop: "2px solid white",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
      display: "inline-block",
    }} />
  );
}

function Tag({ status }) {
  const s = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "3px 10px", borderRadius: 99,
      background: s.bg, color: s.color,
      fontSize: 11, fontWeight: 700, letterSpacing: "0.05em",
      textTransform: "uppercase", fontFamily: "monospace",
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: s.dot,
        boxShadow: status === "executing" ? `0 0 6px ${s.dot}` : "none",
        animation: status === "executing" ? "pulse 1s infinite" : "none",
      }} />
      {s.label}
    </span>
  );
}

function SigProgress({ collected, total }) {
  const pct = (collected / total) * 100;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>Signatures</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: collected >= total ? "#10B981" : "#F8FAFC" }}>
          {collected} / {total}
        </span>
      </div>
      <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: collected >= total
            ? "linear-gradient(90deg, #10B981, #34D399)"
            : "linear-gradient(90deg, #3B82F6, #60A5FA)",
          borderRadius: 99,
          transition: "width 0.4s ease",
        }} />
      </div>
    </div>
  );
}

function AddrBadge({ address, label }) {
  const short = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "–";
  return (
    <span title={address} style={{
      fontFamily: "monospace", fontSize: 12,
      color: "#94A3B8", background: "rgba(255,255,255,0.05)",
      padding: "2px 8px", borderRadius: 4,
    }}>
      {label ? `${label}: ` : ""}{short}
    </span>
  );
}

// ─── Initiate Transfer Modal ──────────────────────────────────────────────────
function InitiateModal({ wallet, onClose, onCreated }) {
  const [form, setForm] = useState({
    tokenSymbol: "USDC",
    amount: "",
    recipientAddress: CONFIG.PANAMA_ADDRESS,
    recipientLabel: "Panama",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const token = CONFIG.TOKENS[form.tokenSymbol];

  const submit = async () => {
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setErr("Enter a valid amount"); return;
    }
    setLoading(true); setErr(null);
    try {
      const result = await api.post("/transfers/initiate", {
        tokenAddress: token.address,
        amount: form.amount,
        recipientAddress: form.recipientAddress,
        recipientLabel: form.recipientLabel,
        createdBy: wallet.address,
      });
      onCreated(result);
      onClose();
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
      backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#0F172A", border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16, padding: 32, width: 440, maxWidth: "90vw",
        boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#F8FAFC", fontFamily: "'DM Sans', sans-serif" }}>
            New Transfer
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748B", cursor: "pointer", fontSize: 20 }}>✕</button>
        </div>

        {/* Token selector */}
        <label style={labelStyle}>Token</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {Object.keys(CONFIG.TOKENS).map(sym => (
            <button
              key={sym}
              onClick={() => setForm(f => ({ ...f, tokenSymbol: sym }))}
              style={{
                flex: 1, padding: "10px 0", borderRadius: 8, border: "none", cursor: "pointer",
                fontWeight: 700, fontSize: 13, transition: "all 0.2s",
                background: form.tokenSymbol === sym ? CONFIG.TOKENS[sym].color : "rgba(255,255,255,0.06)",
                color: form.tokenSymbol === sym ? "white" : "#94A3B8",
              }}
            >{sym}</button>
          ))}
        </div>

        {/* Amount */}
        <label style={labelStyle}>Amount</label>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <input
            type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            style={inputStyle}
          />
          <span style={{
            position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
            color: "#64748B", fontSize: 13, fontWeight: 600,
          }}>{form.tokenSymbol}</span>
        </div>

        {/* Recipient */}
        <label style={labelStyle}>Recipient Address</label>
        <input
          type="text"
          placeholder="0x..."
          value={form.recipientAddress}
          onChange={e => setForm(f => ({ ...f, recipientAddress: e.target.value }))}
          style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
        />
        <div style={{ marginBottom: 16 }} />

        <label style={labelStyle}>Label (optional)</label>
        <input
          type="text"
          placeholder="e.g. Panama"
          value={form.recipientLabel}
          onChange={e => setForm(f => ({ ...f, recipientLabel: e.target.value }))}
          style={inputStyle}
        />

        {err && (
          <div style={{ marginTop: 12, padding: "10px 14px", background: "rgba(239,68,68,0.1)", borderRadius: 8, color: "#EF4444", fontSize: 13 }}>
            {err}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={secondaryBtn}>Cancel</button>
          <button onClick={submit} disabled={loading} style={primaryBtn}>
            {loading ? <Spinner /> : "Create Transfer"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Transfer Card ────────────────────────────────────────────────────────────
function TransferCard({ transfer, wallet, onRefresh }) {
  const [signing, setSigning] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [msg, setMsg] = useState(null);

  const alreadySigned = transfer.signatures?.some(
    s => s.signerAddress?.toLowerCase() === wallet.address?.toLowerCase()
  );
  const canSign = wallet.isOwner && !alreadySigned && transfer.status === "pending";
  const canExecute = wallet.isOwner && transfer.status === "signed";

  const handleSign = async () => {
    setSigning(true); setMsg(null);
    try {
      // Sign the safeTxHash with MetaMask
      const signature = await wallet.signHash(transfer.safeTxHash);
      await api.post(`/transfers/${transfer.transferId}/sign`, {
        signerAddress: wallet.address,
        signature,
      });
      setMsg({ type: "success", text: "Signature submitted!" });
      setTimeout(onRefresh, 800);
    } catch (e) { setMsg({ type: "error", text: e.message }); }
    finally { setSigning(false); }
  };

  const handleExecute = async () => {
    setExecuting(true); setMsg(null);
    try {
      const result = await api.post(`/transfers/${transfer.transferId}/execute`, {});
      setMsg({ type: "success", text: `Executed! TX: ${result.txHash?.slice(0, 10)}…` });
      setTimeout(onRefresh, 1000);
    } catch (e) { setMsg({ type: "error", text: e.message }); }
    finally { setExecuting(false); }
  };

  const tokenColor = Object.values(CONFIG.TOKENS).find(
    t => t.address.toLowerCase() === transfer.tokenAddress?.toLowerCase()
  )?.color || "#3B82F6";

  return (
    <div style={{
      background: "#0F172A",
      border: "1px solid rgba(255,255,255,0.07)",
      borderLeft: `3px solid ${tokenColor}`,
      borderRadius: 12, padding: 20,
      transition: "transform 0.2s, box-shadow 0.2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.3)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{
              fontWeight: 800, fontSize: 22, color: "#F8FAFC",
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {transfer.amountHuman} {transfer.tokenSymbol}
            </span>
            <Tag status={transfer.status} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <AddrBadge address={transfer.recipientAddress} label={transfer.recipientLabel || "To"} />
            <AddrBadge address={transfer.createdBy} label="By" />
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "#475569", marginBottom: 2 }}>
            {new Date(transfer.createdAt).toLocaleDateString()}
          </div>
          <div style={{ fontSize: 10, color: "#334155", fontFamily: "monospace" }}>
            #{transfer.transferId?.slice(0, 8)}
          </div>
        </div>
      </div>

      {/* Signature progress */}
      <SigProgress
        collected={transfer.signatures?.length || 0}
        total={transfer.threshold || CONFIG.THRESHOLD}
      />

      {/* Signers */}
      {transfer.signatures?.length > 0 && (
        <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {transfer.signatures.map((s, i) => (
            <span key={i} style={{
              fontSize: 11, fontFamily: "monospace",
              background: "rgba(16,185,129,0.1)", color: "#34D399",
              padding: "2px 8px", borderRadius: 4,
            }}>
              ✓ {s.signerAddress?.slice(0, 6)}…{s.signerAddress?.slice(-4)}
            </span>
          ))}
        </div>
      )}

      {/* TX Hash */}
      {transfer.txHash && (
        <div style={{ marginTop: 10 }}>
          <a
            href={`https://sepolia.etherscan.io/tx/${transfer.txHash}`}
            target="_blank" rel="noreferrer"
            style={{ fontSize: 12, color: "#3B82F6", textDecoration: "none", fontFamily: "monospace" }}
          >
            ↗ {transfer.txHash.slice(0, 12)}…{transfer.txHash.slice(-6)}
          </a>
        </div>
      )}

      {/* Safe TX Hash */}
      <div style={{ marginTop: 8, fontSize: 10, color: "#334155", fontFamily: "monospace" }}>
        safeTxHash: {transfer.safeTxHash?.slice(0, 14)}…
      </div>

      {/* Message */}
      {msg && (
        <div style={{
          marginTop: 10, padding: "8px 12px", borderRadius: 8, fontSize: 12,
          background: msg.type === "success" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
          color: msg.type === "success" ? "#34D399" : "#EF4444",
        }}>
          {msg.text}
        </div>
      )}

      {/* Actions */}
      {(canSign || canExecute) && (
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          {canSign && (
            <button onClick={handleSign} disabled={signing} style={{
              ...primaryBtn, flex: 1, padding: "10px 0",
            }}>
              {signing ? <Spinner /> : "✍ Sign"}
            </button>
          )}
          {canExecute && (
            <button onClick={handleExecute} disabled={executing} style={{
              ...execBtn, flex: 1, padding: "10px 0",
            }}>
              {executing ? <Spinner /> : "⚡ Execute On-Chain"}
            </button>
          )}
        </div>
      )}

      {alreadySigned && transfer.status === "pending" && (
        <div style={{ marginTop: 12, fontSize: 12, color: "#64748B" }}>
          ✓ You signed. Waiting for {transfer.threshold - (transfer.signatures?.length || 0)} more signature(s).
        </div>
      )}
    </div>
  );
}

// ─── Safe Info Panel ──────────────────────────────────────────────────────────
function SafePanel({ safeInfo }) {
  if (!safeInfo) return null;
  return (
    <div style={{
      background: "#0F172A", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 12, padding: 20, marginBottom: 24,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Treasury (Safe Multisig)
        </h3>
        <span style={{ fontSize: 12, color: "#475569", fontFamily: "monospace" }}>
          Nonce: {safeInfo.nonce} · {safeInfo.threshold}-of-{safeInfo.owners?.length}
        </span>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        {Object.entries(safeInfo.balances || {}).map(([sym, bal]) => (
          <div key={sym} style={{
            flex: 1, minWidth: 100,
            background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "12px 16px",
            border: `1px solid ${CONFIG.TOKENS[sym]?.color || "#334155"}33`,
          }}>
            <div style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>{sym}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#F8FAFC", fontFamily: "'DM Sans', sans-serif" }}>
              {Number(bal).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: "#475569", fontFamily: "monospace" }}>
        {safeInfo.safeAddress}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const wallet = useWallet();
  const [transfers, setTransfers] = useState([]);
  const [safeInfo, setSafeInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [t, s] = await Promise.all([
        api.get("/transfers"),
        api.get("/safe/info"),
      ]);
      setTransfers(t || []);
      setSafeInfo(s);
    } catch (e) {
      console.error("Load error:", e);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Auto-refresh every 15s
  useEffect(() => {
    const id = setInterval(loadData, 15000);
    return () => clearInterval(id);
  }, [loadData]);

  const filteredTransfers = transfers.filter(t =>
    filter === "all" || t.status === filter
  );

  const stats = {
    pending: transfers.filter(t => t.status === "pending").length,
    signed: transfers.filter(t => t.status === "signed").length,
    executed: transfers.filter(t => t.status === "executed").length,
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#060B18",
      fontFamily: "'DM Sans', 'Inter', sans-serif",
      color: "#F8FAFC",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes slideIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
        input:focus { outline: none !important; }
        input::placeholder { color: #334155; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0F172A; }
        ::-webkit-scrollbar-thumb { background: #1E293B; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(6,11,24,0.95)",
        backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 50,
        padding: "0 32px",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg, #3B82F6, #8B5CF6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16,
            }}>⬡</div>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.02em" }}>Solvium</span>
            <span style={{ color: "#334155", fontSize: 14 }}>/ Treasury</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {wallet.address ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {wallet.isOwner && (
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: "#10B981",
                    background: "rgba(16,185,129,0.1)", padding: "3px 10px",
                    borderRadius: 99, letterSpacing: "0.05em",
                  }}>SAFE OWNER</span>
                )}
                <div style={{
                  padding: "6px 14px", borderRadius: 99,
                  background: "rgba(255,255,255,0.06)",
                  fontSize: 13, fontFamily: "monospace",
                  color: "#94A3B8",
                }}>
                  {wallet.address.slice(0, 6)}…{wallet.address.slice(-4)}
                  {wallet.chainId !== CONFIG.CHAIN_ID && (
                    <span style={{ color: "#F59E0B", marginLeft: 8 }}>⚠ Wrong network</span>
                  )}
                </div>
              </div>
            ) : (
              <button onClick={wallet.connect} disabled={wallet.connecting} style={primaryBtn}>
                {wallet.connecting ? <Spinner /> : "Connect Wallet"}
              </button>
            )}
            {wallet.isOwner && (
              <button onClick={() => setShowModal(true)} style={primaryBtn}>
                + New Transfer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 32px" }}>

        {/* Stats row */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Pending", value: stats.pending, color: "#F59E0B" },
            { label: "Ready", value: stats.signed, color: "#3B82F6" },
            { label: "Executed", value: stats.executed, color: "#10B981" },
          ].map(s => (
            <div key={s.label} style={{
              flex: 1, background: "#0F172A",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 10, padding: "14px 18px",
            }}>
              <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Safe panel */}
        <SafePanel safeInfo={safeInfo} />

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
          {["all", "pending", "signed", "executed", "failed"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: 12, textTransform: "capitalize",
              background: filter === f ? "rgba(59,130,246,0.2)" : "transparent",
              color: filter === f ? "#3B82F6" : "#475569",
              transition: "all 0.15s",
            }}>{f}</button>
          ))}
          <button onClick={loadData} style={{
            marginLeft: "auto", padding: "6px 14px", borderRadius: 8,
            border: "1px solid rgba(255,255,255,0.08)", background: "none",
            color: "#475569", cursor: "pointer", fontSize: 12,
          }}>
            {loading ? "↻ Loading…" : "↻ Refresh"}
          </button>
        </div>

        {/* Transfers list */}
        {loading && transfers.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "#334155" }}>Loading transfers…</div>
        ) : filteredTransfers.length === 0 ? (
          <div style={{
            textAlign: "center", padding: 60,
            background: "#0F172A", borderRadius: 12,
            border: "1px dashed rgba(255,255,255,0.06)",
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🏦</div>
            <div style={{ color: "#475569", fontSize: 14 }}>
              {filter === "all" ? "No transfers yet." : `No ${filter} transfers.`}
            </div>
            {wallet.isOwner && filter === "all" && (
              <button onClick={() => setShowModal(true)} style={{ ...primaryBtn, marginTop: 16 }}>
                Create First Transfer
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "slideIn 0.3s ease" }}>
            {filteredTransfers.map(t => (
              <TransferCard
                key={t.transferId}
                transfer={t}
                wallet={wallet}
                onRefresh={loadData}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <InitiateModal
          wallet={wallet}
          onClose={() => setShowModal(false)}
          onCreated={(result) => {
            showToast(`Transfer created! Hash: ${result.safeTxHash?.slice(0, 10)}…`);
            loadData();
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24,
          background: toast.type === "success" ? "#10B981" : "#EF4444",
          color: "white", padding: "12px 20px", borderRadius: 10,
          fontSize: 13, fontWeight: 600, zIndex: 200,
          animation: "slideIn 0.2s ease",
          boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
        }}>
          {toast.msg}
        </div>
      )}

      {/* Wallet error */}
      {wallet.error && (
        <div style={{
          position: "fixed", bottom: 24, left: 24,
          background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
          color: "#EF4444", padding: "10px 16px", borderRadius: 8, fontSize: 12,
        }}>
          {wallet.error}
        </div>
      )}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const labelStyle = {
  display: "block", fontSize: 12, fontWeight: 600,
  color: "#64748B", marginBottom: 6, textTransform: "uppercase",
  letterSpacing: "0.06em",
};

const inputStyle = {
  width: "100%", padding: "11px 14px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8, color: "#F8FAFC", fontSize: 14,
  marginBottom: 0,
  transition: "border-color 0.2s",
};

const primaryBtn = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer",
  background: "linear-gradient(135deg, #3B82F6, #2563EB)",
  color: "white", fontWeight: 700, fontSize: 13,
  transition: "opacity 0.2s, transform 0.1s",
};

const secondaryBtn = {
  ...primaryBtn,
  background: "rgba(255,255,255,0.06)",
  color: "#94A3B8",
};

const execBtn = {
  ...primaryBtn,
  background: "linear-gradient(135deg, #10B981, #059669)",
};