"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Check, CloudOff, Save, ShieldCheck } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";

export default function ProfilePage() {
  const { profile, updateProfile } = useLibrary();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setUsername(profile.username);
    setBio(profile.bio);
  }, [profile]);

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateProfile({ displayName: displayName.trim(), username: username.trim(), bio: bio.trim() });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="page profile-page">
      <header className="page-heading"><div><h1>プロフィール</h1><p className="page-subtitle">このブラウザーで使う表示名を設定できます。</p></div></header>
      <div className="profile-layout">
        <section className="detail-section">
          <div className="profile-identity"><span className="profile-avatar">{displayName.slice(0, 1) || "読"}</span><div><h2>{displayName || "読書家"}</h2><p>@{username || "reader"}</p></div></div>
          <form className="stack-form" onSubmit={saveProfile}>
            <label>表示名<input className="input-control" required maxLength={50} value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>
            <label>ユーザー名<input className="input-control" required maxLength={30} value={username} onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))} /><span className="field-hint">英数字・ハイフン・アンダースコアが使えます。</span></label>
            <label>ひとこと<textarea className="input-control textarea" maxLength={500} value={bio} onChange={(event) => setBio(event.target.value)} rows={4} placeholder="好きな本や読書のこと" /></label>
            <button type="submit" className="primary-button"><Save size={16} />プロフィールを保存</button>
            {saved && <p className="inline-message success" role="status"><Check size={15} />プロフィールを保存しました。</p>}
          </form>
        </section>
        <aside className="profile-settings">
          <section className="detail-section"><h2><CloudOff size={18} />ローカル保存</h2><p>本棚とプロフィールは現在このブラウザー内に保存されます。別の端末との同期やログインは、このUI-MVPではまだ利用できません。</p></section>
          <section className="detail-section"><h2><ShieldCheck size={18} />プライバシー</h2><p>読書メモと感想は公開されず、このブラウザーに保存されます。認証やクラウド同期を追加する際は、公開範囲の設定を提供します。</p></section>
        </aside>
      </div>
    </div>
  );
}
