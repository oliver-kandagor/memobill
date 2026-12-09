import React, { useState } from "react";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { PaywallCard } from "../../components/premium/PaywallCard.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Dialog } from "../../components/overlays/Dialog.jsx";
import { ConsentSheet } from "../../components/overlays/ConsentSheet.jsx";
import { Icon } from "../../components/core/Icon.jsx";

export function Account({ theme, setTheme, offline, setOffline }) {
  const [dlg, setDlg] = useState(false);
  const [consent, setConsent] = useState(false);
  const Row = ({ icon, label, value, onClick }) => (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 52, padding: "0 16px", background: "none", border: "none", borderTop: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", font: "var(--type-body)", cursor: "pointer", textAlign: "left" }}>
      <Icon name={icon} /><span style={{ flex: 1 }}>{label}</span><span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{value}</span><Icon name="chevron-right" />
    </button>
  );
  return (
    <>
      <div style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none" }}>
        <TopAppBar variant="large" title="Tài khoản" divider={false} />
        <div style={{ padding: "0 16px 16px" }}><PaywallCard /></div>
        <Row icon={theme === "dark" ? "moon" : "sun"} label="Giao diện" value={theme === "dark" ? "Tối" : "Sáng"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />
        <Row icon="cellular-signal-off" label="Mô phỏng ngoại tuyến" value={offline ? "Bật" : "Tắt"} onClick={() => setOffline(!offline)} />
        <Row icon="lock" label="Quyền riêng tư & AI" value="" onClick={() => setConsent(true)} />
        <div style={{ padding: 16, borderTop: "var(--border-1) solid var(--border-default)" }}><Button variant="destructive" fullWidth onClick={() => setDlg(true)}>Xoá ví Tiền mặt</Button></div>
      </div>
      <Dialog open={dlg} destructive title="Xoá ví “Tiền mặt”?" confirmLabel="Xoá ví" onConfirm={() => setDlg(false)} onCancel={() => setDlg(false)}>32 giao dịch trong ví này sẽ bị xoá vĩnh viễn. Không thể hoàn tác.</Dialog>
      <ConsentSheet open={consent} onAccept={() => setConsent(false)} onDecline={() => setConsent(false)} />
    </>
  );
}
