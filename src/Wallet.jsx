import React, { useEffect, useState } from "react";
import { getWallets } from "@wallet-standard/app";
import { Wallet as WalletIcon, ArrowRight } from "lucide-react";
import { Modal } from "./shared.jsx";

const registry = getWallets();
const installed = () =>
  registry
    .get()
    .filter(
      (w) =>
        w.chains.some((c) => c.startsWith("solana:")) &&
        w.features["standard:connect"],
    );
const solAccount = (accounts) =>
  accounts.find((a) => a.chains.some((c) => c.startsWith("solana:")));
export function Wallet() {
  const [show, setShow] = useState(false),
    [options, setOptions] = useState(installed);
  const [session, setSession] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const refresh = () => setOptions(installed());
    const add = registry.on("register", refresh),
      remove = registry.on("unregister", refresh);
    return () => {
      add();
      remove();
    };
  }, []);
  useEffect(() => {
    if (!session) return;
    return session.wallet.features["standard:events"]?.on(
      "change",
      ({ accounts }) => {
        if (!accounts) return;
        const account = solAccount(accounts);
        setSession(
          account ? { wallet: session.wallet, address: account.address } : null,
        );
      },
    );
  }, [session?.wallet]);
  async function connect(wallet) {
    setBusy(true);
    setError("");
    try {
      const { accounts } = await wallet.features["standard:connect"].connect();
      const account = solAccount(accounts);
      if (!account) throw Error();
      setSession({ wallet, address: account.address });
      setShow(false);
    } catch {
      setError("Connection didn’t complete. Unlock your wallet or try again.");
    } finally {
      setBusy(false);
    }
  }
  async function disconnect() {
    setBusy(true);
    try {
      await session.wallet.features["standard:disconnect"]?.disconnect();
      setSession(null);
      setShow(false);
    } catch {
      setError("Couldn’t disconnect. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="action wallet"
        onClick={() => {
          setShow(true);
          setError("");
        }}
      >
        <WalletIcon size={16} />
        {session
          ? session.address.slice(0, 4) + "…" + session.address.slice(-4)
          : "Connect wallet"}
      </button>
      {show && (
        <Modal
          title={session ? "Connected wallet" : "Connect wallet"}
          onClose={() => setShow(false)}
        >
          {session ? (
            <>
              <p>{session.wallet.name}</p>
              <code className="address">{session.address}</code>
              <button
                className="wide secondary"
                disabled={busy}
                onClick={disconnect}
              >
                Disconnect
              </button>
            </>
          ) : (
            <>
              <p>
                Share your public address only. You can explore every demo
                feature without connecting.
              </p>
              {options.length ? (
                options.map((w, i) => (
                  <button
                    className="wallet-option"
                    key={i}
                    disabled={busy}
                    onClick={() => connect(w)}
                  >
                    {w.name}
                    <ArrowRight size={16} />
                  </button>
                ))
              ) : (
                <p role="status" className="callout">
                  No Solana wallet detected. Open this page in a wallet browser
                  or enable a Solana wallet extension.
                </p>
              )}
              {busy && <p role="status">Waiting for wallet…</p>}
            </>
          )}
          {error && (
            <p className="negative" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
