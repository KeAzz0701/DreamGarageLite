// frontend/app/settings/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, apiBaseUrl, extractErrorMessage } from '@/lib/api';
import GoogleCalendarIntegrationCard from '@/components/settings/GoogleCalendarIntegrationCard';
import { QrCodeImage } from '@/components/ui/QrCodeImage';

const LINE_BASIC_ID = process.env.NEXT_PUBLIC_LINE_BASIC_ID;

const PLAN_ORDER = ['FREE', 'LITE', 'STANDARD', 'PRO'];

const PLAN_TAGLINES: Record<string, string> = {
  FREE: '基本機能を試したい店舗向け',
  LITE: '顧客管理と再来店フォローを始めたい店舗向け',
  STANDARD: 'LINE対応まで効率化したい店舗向け',
  PRO: '予約受付までまとめて管理したい店舗向け',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: '現金',
  BANK_TRANSFER: '振込',
  CARD: 'カード',
  E_MONEY: '電子決済',
  CARRIER_BILLING: 'スマホ料金支払い',
};

export default function SettingsPage() {
  const router = useRouter();

  const [company, setCompany] = useState<any>(null);
  const [license, setLicense] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [planInfo, setPlanInfo] = useState<any>(null);
  const [planRequests, setPlanRequests] = useState<any[]>([]);
  const [feeRates, setFeeRates] = useState<any[]>([]);
  const [newFeeRateDraft, setNewFeeRateDraft] = useState<
    Record<string, { name: string; price: string; isLaborItem: boolean }>
  >({});
  const [openFeeCategories, setOpenFeeCategories] = useState<Set<string>>(new Set());
  const [reminderTypes, setReminderTypes] = useState<any[]>([]);
  const [openReminderTypes, setOpenReminderTypes] = useState<Set<number>>(new Set());
  const [openPlanCards, setOpenPlanCards] = useState<Set<string>>(new Set());
  const [planCardsInitialized, setPlanCardsInitialized] = useState(false);
  const [newReminderDraft, setNewReminderDraft] = useState({
    name: '',
    intervalMonths: '',
    intervalKm: '',
  });
  const [staffJoinCode, setStaffJoinCode] = useState('');
  const [staffLinks, setStaffLinks] = useState<
    {
      id: number;
      displayName: string | null;
      joinedAt: string;
      approvedAt: string | null;
      staffAccessCode: string | null;
    }[]
  >([]);
  const [isStaff, setIsStaff] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    // 社員のLINE入室セッションかどうかで、会社情報・振込先・料金プラン・
    // 社員用LINE連携の各パネルを表示するかを決める(バックエンドも同様に書き込みを制限している)
    const me = await api<any>('/auth/me');
    const staffSession = !!me.staffDisplayName;
    setIsStaff(staffSession);

    const companyJson = await api<any>('/company');

    setCompany(companyJson);

    if (!companyJson) return;

    const settingsJson = await api<any>(
      `/settings/${companyJson.id}`,
    );

    setSettings(settingsJson);

    const rates = await api<any[]>('/fee-rates');
    setFeeRates(rates);

    const reminders = await api<any[]>('/maintenance-reminder-types');
    setReminderTypes(reminders);

    if (staffSession) return;

    if (companyJson.license?.licenseKey) {
      const licenseJson = await api<any>(
        `/license/${companyJson.license.licenseKey}`,
      );

      setLicense(licenseJson);
    }

    const planJson = await api<any>(
      `/license/company/${companyJson.id}/plans`,
    );

    setPlanInfo(planJson);

    if (!planCardsInitialized) {
      setOpenPlanCards(new Set([planJson.current?.plan ?? PLAN_ORDER[0]]));
      setPlanCardsInitialized(true);
    }

    const requests = await api<any[]>(
      `/license/company/${companyJson.id}/plan-change-requests`,
    );

    setPlanRequests(requests);

    const staffLineInfo = await api<{ joinCode: string }>('/company/staff-line-info');
    setStaffJoinCode(staffLineInfo.joinCode);

    const staffLinkList = await api<typeof staffLinks>('/company/staff-line-links');
    setStaffLinks(staffLinkList);
  }

  function goToPaymentScreen(plan: string) {
    if (plan === 'FREE') {
      switchToFree();
      return;
    }

    router.push(`/settings/payment?plan=${plan}`);
  }

  async function switchToFree() {
    const currentLabel = planInfo?.current?.limits?.label;
    const warning =
      currentLabel && currentLabel !== '無料版'
        ? `現在の「${currentLabel}」から無料プランに切り替えます。\n` +
          '切替は即時に反映され、LINE自動応答・顧客ポータル・Web予約受付などの機能がすぐに使えなくなります。\n' +
          '元のプランに戻す場合は、あらためてお申込み(有料プランは入金確認後の承認)が必要です。\n\n' +
          '本当に無料プランに切り替えますか？'
        : '無料プランに切り替えますか？';

    if (!window.confirm(warning)) return;

    try {
      await api(`/license/company/${company.id}/plans`, {
        method: 'PATCH',
        body: JSON.stringify({ plan: 'FREE' }),
      });
      await load();
    } catch (e: any) {
      alert(e.message);
    }
  }

  async function switchToDemo() {
    try {
      await api(`/license/company/${company.id}/plans`, {
        method: 'PATCH',
        body: JSON.stringify({ plan: 'DEMO' }),
      });
      await load();
    } catch (e: any) {
      alert(e.message);
    }
  }

  async function save() {
    await api(`/settings/${company.id}`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });

    alert('保存しました');
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    router.replace('/login');
  }

  async function removeStaffLink(id: number) {
    if (
      !window.confirm(
        'このスタッフの連携を解除しますか？毎朝の通知が届かなくなるほか、この入室IDでのガレージ・カルテへのログインもできなくなります。',
      )
    )
      return;

    try {
      await api(`/company/staff-line-links/${id}`, { method: 'DELETE' });
      setStaffLinks((links) => links.filter((l) => l.id !== id));
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function approveStaffLink(id: number) {
    if (
      !window.confirm(
        'この参加申請を承認しますか？承認すると、この人に入室IDが届き、毎朝のお客様一覧の通知とガレージ・カルテへのログインが使えるようになります。心当たりのない申請は承認しないでください。',
      )
    )
      return;

    try {
      await api(`/company/staff-line-links/${id}/approve`, { method: 'POST' });
      const staffLinkList = await api<typeof staffLinks>('/company/staff-line-links');
      setStaffLinks(staffLinkList);
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function regenerateStaffJoinCode() {
    if (
      !window.confirm(
        '社員用の参加コード(QRコード)を作り直しますか？今までのコードとQRコードはすぐに使えなくなります。登録済みのスタッフはそのまま使えます。',
      )
    )
      return;

    try {
      const { joinCode } = await api<{ joinCode: string }>('/company/staff-join-code/regenerate', {
        method: 'POST',
      });
      setStaffJoinCode(joinCode);
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function regenerateStaffAccessCode(id: number) {
    if (!window.confirm('入室IDを再発行しますか？今まで使っていた入室IDは使えなくなります。')) return;

    try {
      const { staffAccessCode } = await api<{ staffAccessCode: string | null }>(
        `/company/staff-line-links/${id}/regenerate-code`,
        { method: 'POST' },
      );
      setStaffLinks((links) =>
        links.map((l) => (l.id === id ? { ...l, staffAccessCode } : l)),
      );
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function saveCompany() {
    await api(`/company/${company.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        companyName: company.companyName,
        address: company.address,
        invoiceNumber: company.invoiceNumber,
        phone: company.phone,
      }),
    });

    alert('会社情報を保存しました');
  }

  async function saveFeeRate(id: number, price: number) {
    setFeeRates((rates) =>
      rates.map((r) => (r.id === id ? { ...r, price } : r)),
    );
  }

  async function submitFeeRate(rate: any) {
    await api(`/fee-rates/${rate.id}`, {
      method: 'PUT',
      body: JSON.stringify({ price: rate.price }),
    });
  }

  async function toggleFeeRateLaborItem(id: number) {
    const rate = feeRates.find((r) => r.id === id);
    if (!rate) return;

    const isLaborItem = !rate.isLaborItem;
    setFeeRates((rates) => rates.map((r) => (r.id === id ? { ...r, isLaborItem } : r)));

    try {
      await api(`/fee-rates/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isLaborItem }),
      });
    } catch (e: any) {
      alert(extractErrorMessage(e));
      load();
    }
  }

  function toggleFeeCategoryOpen(category: string) {
    setOpenFeeCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }

  function renameFeeRateDraft(id: number, itemName: string) {
    setFeeRates((rates) => rates.map((r) => (r.id === id ? { ...r, itemName } : r)));
  }

  async function submitFeeRateName(id: number) {
    const rate = feeRates.find((r) => r.id === id);
    if (!rate) return;

    try {
      await api(`/fee-rates/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ itemName: rate.itemName }),
      });
    } catch (e: any) {
      alert(extractErrorMessage(e));
      load();
    }
  }

  async function removeFeeRateItem(id: number) {
    if (!window.confirm('この項目を削除しますか？')) return;

    try {
      await api(`/fee-rates/${id}`, { method: 'DELETE' });
      setFeeRates((rates) => rates.filter((r) => r.id !== id));
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function addFeeRateItem(category: string) {
    const draft = newFeeRateDraft[category];
    const name = draft?.name?.trim();

    if (!name) return;

    try {
      const created = await api<any>('/fee-rates', {
        method: 'POST',
        body: JSON.stringify({
          vehicleCategory: category,
          itemName: name,
          price: Number(draft?.price) || 0,
          isLaborItem: Boolean(draft?.isLaborItem),
        }),
      });
      setFeeRates((rates) => [...rates, created]);
      setNewFeeRateDraft((d) => ({ ...d, [category]: { name: '', price: '', isLaborItem: false } }));
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function moveFeeRateItem(category: string, id: number, direction: -1 | 1) {
    const rows = feeRates
      .filter((r) => r.vehicleCategory === category)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const idx = rows.findIndex((r) => r.id === id);
    const swapIdx = idx + direction;

    if (idx < 0 || swapIdx < 0 || swapIdx >= rows.length) return;

    const reordered = [...rows];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
    const orderedIds = reordered.map((r) => r.id);

    setFeeRates((rates) =>
      rates.map((r) => {
        const newIndex = orderedIds.indexOf(r.id);
        return newIndex >= 0 ? { ...r, sortOrder: newIndex } : r;
      }),
    );

    try {
      await api('/fee-rates/reorder', {
        method: 'POST',
        body: JSON.stringify({ vehicleCategory: category, orderedIds }),
      });
    } catch (e: any) {
      alert(extractErrorMessage(e));
      load();
    }
  }

  function toggleReminderTypeOpen(id: number) {
    setOpenReminderTypes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function togglePlanCard(key: string) {
    setOpenPlanCards((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function updateReminderTypeDraft(id: number, patch: Record<string, any>) {
    setReminderTypes((types) => types.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  async function submitReminderType(id: number) {
    const type = reminderTypes.find((t) => t.id === id);
    if (!type) return;

    try {
      await api(`/maintenance-reminder-types/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: type.name,
          intervalMonths: type.intervalMonths === '' ? null : Number(type.intervalMonths),
          intervalKm: type.intervalKm === '' ? null : Number(type.intervalKm),
        }),
      });
    } catch (e: any) {
      alert(extractErrorMessage(e));
      load();
    }
  }

  async function removeReminderType(id: number) {
    if (!window.confirm('このリマインドを削除しますか？')) return;

    try {
      await api(`/maintenance-reminder-types/${id}`, { method: 'DELETE' });
      setReminderTypes((types) => types.filter((t) => t.id !== id));
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function addReminderType() {
    const name = newReminderDraft.name.trim();
    if (!name) return;

    try {
      const created = await api<any>('/maintenance-reminder-types', {
        method: 'POST',
        body: JSON.stringify({
          name,
          intervalMonths: newReminderDraft.intervalMonths
            ? Number(newReminderDraft.intervalMonths)
            : undefined,
          intervalKm: newReminderDraft.intervalKm ? Number(newReminderDraft.intervalKm) : undefined,
        }),
      });
      setReminderTypes((types) => [...types, created]);
      setNewReminderDraft({ name: '', intervalMonths: '', intervalKm: '' });
    } catch (e: any) {
      alert(extractErrorMessage(e));
    }
  }

  async function moveReminderType(id: number, direction: -1 | 1) {
    const rows = [...reminderTypes].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = rows.findIndex((r) => r.id === id);
    const swapIdx = idx + direction;

    if (idx < 0 || swapIdx < 0 || swapIdx >= rows.length) return;

    const reordered = [...rows];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
    const orderedIds = reordered.map((r) => r.id);

    setReminderTypes((types) =>
      types.map((t) => {
        const newIndex = orderedIds.indexOf(t.id);
        return newIndex >= 0 ? { ...t, sortOrder: newIndex } : t;
      }),
    );

    try {
      await api('/maintenance-reminder-types/reorder', {
        method: 'POST',
        body: JSON.stringify({ orderedIds }),
      });
    } catch (e: any) {
      alert(extractErrorMessage(e));
      load();
    }
  }

  if (!company || !settings) {
    return <div className="text-center text-[var(--muted)] py-10">読み込み中...</div>;
  }

  return (
    <>
      <div className="flex justify-between mb-6">
        <h1 className="disp text-3xl">設定</h1>

        <Link href="/" className="btn btn-ghost">
          戻る
        </Link>
      </div>

      <div className="settings-grid">

      <div className="panel mb-4">
        <h2 className="disp text-xl mb-3">データ出力</h2>
        <p className="note mb-3">
          顧客・車両・整備履歴のデータをExcelファイルでダウンロードします。
        </p>
        <a
          href={`${apiBaseUrl()}/export/excel`}
          className="btn btn-primary"
        >
          📊 Excelでエクスポート
        </a>
      </div>

      <div className="panel mb-4">
        <h2 className="disp text-xl mb-3">お知らせ</h2>
        <p className="note mb-3">
          お客様のLINEに配信するお知らせ・キャンペーン情報を投稿・編集できます。
        </p>
        <Link href="/announcements" className="btn btn-primary">
          📢 お知らせを管理する
        </Link>
      </div>

      {!isStaff && (
        <div className="panel mb-4">
          <h2 className="disp text-xl mb-3">社員用LINE連携・ログイン</h2>
          <p className="note mb-3">
            このQRコードを社員のLINEで読み取っていただくと、毎朝6時ごろに本日のご予約と、車検満了日が2ヶ月以内のお客様一覧(お名前・車両名・電話番号・住所)が届くほか、会社パスワードを教えなくても「入室ID」でガレージ・カルテにログインできるようになります。
            お客様用の連携コードとは別枠なので、お客様には表示しないでください。連携を解除すると、その社員はログインもできなくなります。
            QRコードを読み取った人は「承認待ち」として下に表示され、ここで承認するまでは通知もログインも届きません。QRコードを見せてはいけない人に見られた場合は、「参加コードを作り直す」を押してください。
          </p>

          {staffJoinCode && (
            <div className="flex flex-wrap items-start gap-6">
              {LINE_BASIC_ID ? (
                <div className="text-center">
                  <QrCodeImage
                    value={`https://line.me/R/oaMessage/${LINE_BASIC_ID}/?${encodeURIComponent('GKSTAFF-' + staffJoinCode)}`}
                    size={180}
                    alt="社員用LINE参加QRコード"
                    className="mx-auto"
                  />
                  <div className="mono mt-2 text-sm">GKSTAFF-{staffJoinCode}</div>
                  <a
                    href={`https://line.me/R/oaMessage/${LINE_BASIC_ID}/?${encodeURIComponent('GKSTAFF-' + staffJoinCode)}`}
                    className="btn btn-primary btn-sm mt-2"
                    target="_blank"
                    rel="noreferrer"
                  >
                    💬 このスマホの公式LINEを開く
                  </a>
                  <div className="text-xs text-[var(--muted)] mt-1">
                    タップすると公式LINEのトーク画面が開き、参加コードが入力欄に自動で入ります。送信すると参加申請になり、この画面で承認すると連携完了です。
                  </div>
                  <button onClick={regenerateStaffJoinCode} className="btn btn-ghost btn-sm mt-2">
                    🔄 参加コードを作り直す
                  </button>
                </div>
              ) : (
                <div className="text-sm">
                  参加コード：<span className="mono font-bold">GKSTAFF-{staffJoinCode}</span>
                  <button onClick={regenerateStaffJoinCode} className="btn btn-ghost btn-sm ml-2">
                    🔄 参加コードを作り直す
                  </button>
                </div>
              )}

              <div className="flex-1 min-w-[220px]">
                {staffLinks.some((s) => !s.approvedAt) && (
                  <div className="mb-4">
                    <div className="kicker mono text-xs text-[var(--muted)] mb-2">
                      承認待ち（{staffLinks.filter((s) => !s.approvedAt).length}名）
                    </div>
                    {staffLinks
                      .filter((s) => !s.approvedAt)
                      .map((s) => (
                        <div key={s.id} className="minirow">
                          <span className="l">{s.displayName ?? '(表示名未取得)'}</span>
                          <span className="r flex items-center gap-2">
                            <span className="mono text-xs text-[var(--muted)]">
                              {new Date(s.joinedAt).toLocaleDateString('ja-JP')}
                            </span>
                            <button
                              onClick={() => approveStaffLink(s.id)}
                              className="btn btn-primary btn-sm"
                            >
                              承認
                            </button>
                            <button
                              onClick={() => removeStaffLink(s.id)}
                              className="btn-icon"
                              title="申請を取り消す"
                            >
                              ✕
                            </button>
                          </span>
                        </div>
                      ))}
                  </div>
                )}

                <div className="kicker mono text-xs text-[var(--muted)] mb-2">
                  登録済みスタッフ（{staffLinks.filter((s) => s.approvedAt).length}名）
                </div>

                {staffLinks.filter((s) => s.approvedAt).length === 0 ? (
                  <div className="empty">まだ誰も登録していません。</div>
                ) : (
                  staffLinks.filter((s) => s.approvedAt).map((s) => (
                    <div key={s.id} className="minirow">
                      <span className="l">
                        {s.displayName ?? '(表示名未取得)'}
                        {s.staffAccessCode && (
                          <span className="mono text-xs text-[var(--muted)] ml-2">
                            入室ID: {s.staffAccessCode}
                          </span>
                        )}
                      </span>
                      <span className="r flex items-center gap-2">
                        <span className="mono text-xs text-[var(--muted)]">
                          {new Date(s.joinedAt).toLocaleDateString('ja-JP')}
                        </span>
                        <button
                          onClick={() => regenerateStaffAccessCode(s.id)}
                          className="btn-icon"
                          title="入室IDを再発行"
                        >
                          🔄
                        </button>
                        <button
                          onClick={() => removeStaffLink(s.id)}
                          className="btn-icon"
                          title="登録解除"
                        >
                          ✕
                        </button>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <GoogleCalendarIntegrationCard />

      {!isStaff && (
      <div className="panel space-y-5 mb-4">
        <h2 className="disp text-xl">会社情報（見積書・請求書に使用）</h2>

        <label className="field-label">
          会社名
          <input
            className="input"
            value={company.companyName ?? ''}
            onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
          />
        </label>

        <label className="field-label">
          住所
          <input
            className="input"
            value={company.address ?? ''}
            onChange={(e) => setCompany({ ...company, address: e.target.value })}
          />
        </label>

        <div className="grid2">
          <label className="field-label">
            電話番号
            <input
              className="input"
              value={company.phone ?? ''}
              onChange={(e) => setCompany({ ...company, phone: e.target.value })}
            />
          </label>

          <label className="field-label">
            インボイス登録番号
            <input
              className="input"
              placeholder="T1234567890123"
              value={company.invoiceNumber ?? ''}
              onChange={(e) =>
                setCompany({ ...company, invoiceNumber: e.target.value })
              }
            />
          </label>
        </div>

        <button onClick={saveCompany} className="btn btn-primary">
          会社情報を保存
        </button>
      </div>
      )}

      <div className="panel mb-4">
        <h2 className="disp text-xl mb-3">料金表（見積の自動入力に使用）</h2>
        <p className="note mb-3">
          車検見積を作成する際、車両区分ごとにここで設定した金額が自動入力されます（あとから個別に修正できます）。
        </p>

        {['KEI', 'REGULAR', 'LARGE', 'CARGO'].map((category) => {
          const CATEGORY_LABELS: Record<string, string> = {
            KEI: '軽自動車',
            REGULAR: '普通乗用',
            LARGE: '大型・特殊',
            CARGO: '貨物自動車',
          };

          const rows = feeRates
            .filter((r) => r.vehicleCategory === category)
            .sort((a, b) => a.sortOrder - b.sortOrder);

          const draft = newFeeRateDraft[category] ?? { name: '', price: '', isLaborItem: false };
          const categoryOpen = openFeeCategories.has(category);

          return (
            <div key={category} className="feerate-category mb-2">
              <div
                className="feerate-category-head"
                onClick={() => toggleFeeCategoryOpen(category)}
              >
                <span className="feerate-category-title">
                  {CATEGORY_LABELS[category]}
                  <span className="feerate-count">{rows.length}</span>
                </span>
                <span className={`feerate-chevron ${categoryOpen ? 'is-open' : ''}`} aria-hidden>
                  ▾
                </span>
              </div>

              {categoryOpen && (
                <div className="feerate-category-body">
                  {rows.length === 0 && (
                    <div className="text-xs text-[var(--muted)] mb-2">項目がありません。</div>
                  )}

                  {rows.map((rate, i) => (
                    <div key={rate.id} className="minirow">
                      <span className="l flex items-center gap-1">
                        <span className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => moveFeeRateItem(category, rate.id, -1)}
                            disabled={i === 0}
                            className="btn-icon"
                            style={{ padding: 0, lineHeight: 1, opacity: i === 0 ? 0.3 : 1 }}
                            title="上に移動"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFeeRateItem(category, rate.id, 1)}
                            disabled={i === rows.length - 1}
                            className="btn-icon"
                            style={{ padding: 0, lineHeight: 1, opacity: i === rows.length - 1 ? 0.3 : 1 }}
                            title="下に移動"
                          >
                            ▼
                          </button>
                        </span>
                        <input
                          className="input"
                          value={rate.itemName}
                          onChange={(e) => renameFeeRateDraft(rate.id, e.target.value)}
                          onBlur={() => submitFeeRateName(rate.id)}
                        />
                        <button
                          type="button"
                          onClick={() => toggleFeeRateLaborItem(rate.id)}
                          className={`feerate-type-toggle ${rate.isLaborItem ? 'labor' : 'parts'}`}
                          title="部品代／技術料の区分を切り替え"
                        >
                          {rate.isLaborItem ? '🔧 技術料' : '🔩 部品代'}
                        </button>
                      </span>
                      <span className="r flex items-center gap-2">
                        <input
                          type="number"
                          step="100"
                          className="input"
                          style={{ width: 100 }}
                          value={rate.price}
                          onChange={(e) =>
                            saveFeeRate(rate.id, Number(e.target.value))
                          }
                          onBlur={() =>
                            submitFeeRate(feeRates.find((r) => r.id === rate.id))
                          }
                        />
                        円
                        <button
                          type="button"
                          onClick={() => removeFeeRateItem(rate.id)}
                          className="btn-icon"
                          title="この項目を削除"
                        >
                          ✕
                        </button>
                      </span>
                    </div>
                  ))}

                  <div className="minirow">
                    <span className="l flex items-center gap-1">
                      <input
                        className="input"
                        placeholder="新しい項目名"
                        value={draft.name}
                        onChange={(e) =>
                          setNewFeeRateDraft((d) => ({ ...d, [category]: { ...draft, name: e.target.value } }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setNewFeeRateDraft((d) => ({
                            ...d,
                            [category]: { ...draft, isLaborItem: !draft.isLaborItem },
                          }))
                        }
                        className={`feerate-type-toggle ${draft.isLaborItem ? 'labor' : 'parts'}`}
                        title="部品代／技術料の区分を切り替え"
                      >
                        {draft.isLaborItem ? '🔧 技術料' : '🔩 部品代'}
                      </button>
                    </span>
                    <span className="r flex items-center gap-2">
                      <input
                        type="number"
                        step="100"
                        className="input"
                        style={{ width: 100 }}
                        placeholder="0"
                        value={draft.price}
                        onChange={(e) =>
                          setNewFeeRateDraft((d) => ({ ...d, [category]: { ...draft, price: e.target.value } }))
                        }
                      />
                      円
                      <button
                        type="button"
                        onClick={() => addFeeRateItem(category)}
                        className="btn btn-ghost btn-sm"
                      >
                        ＋追加
                      </button>
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!isStaff && (
      <div className="panel space-y-5 mb-4">
        <h2 className="disp text-xl">振込先情報（納品書・請求書に印刷されます）</h2>

        <div className="grid2">
          <label className="field-label">
            金融機関名
            <input
              className="input"
              placeholder="例: 楽天銀行"
              value={settings.bankName ?? ''}
              onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
            />
          </label>

          <label className="field-label">
            支店名
            <input
              className="input"
              placeholder="例: 229"
              value={settings.bankBranchName ?? ''}
              onChange={(e) => setSettings({ ...settings, bankBranchName: e.target.value })}
            />
          </label>

          <label className="field-label">
            口座種別
            <select
              className="input"
              value={settings.bankAccountType ?? '普通'}
              onChange={(e) => setSettings({ ...settings, bankAccountType: e.target.value })}
            >
              <option value="普通">普通</option>
              <option value="当座">当座</option>
            </select>
          </label>

          <label className="field-label">
            口座番号
            <input
              className="input"
              placeholder="例: 2002958"
              value={settings.bankAccountNumber ?? ''}
              onChange={(e) => setSettings({ ...settings, bankAccountNumber: e.target.value })}
            />
          </label>

          <label className="field-label">
            口座名義
            <input
              className="input"
              placeholder="例: カ）ドリームガレージ"
              value={settings.bankAccountHolder ?? ''}
              onChange={(e) => setSettings({ ...settings, bankAccountHolder: e.target.value })}
            />
          </label>
        </div>

        <button onClick={save} className="btn btn-primary">
          振込先を保存
        </button>
      </div>
      )}

      <div className="panel space-y-5">
        <h2 className="disp text-xl">見積書設定</h2>

        <label className="field-label">
          ライセンス
          <input className="input" value={license?.plan ?? ''} disabled />
        </label>

        <label className="field-label">
          見積書に記載する規約・注意書き
          <textarea
            rows={4}
            className="input"
            placeholder="例: 本見積は概算です。実際の金額は診断後に確定します。"
            value={settings.estimateTerms ?? ''}
            onChange={(e) =>
              setSettings({ ...settings, estimateTerms: e.target.value })
            }
          />
        </label>

        <label className="field-label">
          工賃(1時間あたり)
          <input
            className="input"
            type="number"
            step="100"
            placeholder="例: 7500"
            value={settings.laborRatePerHour ?? ''}
            onChange={(e) =>
              setSettings({
                ...settings,
                laborRatePerHour: e.target.value === '' ? null : Number(e.target.value),
              })
            }
          />
        </label>

        <button onClick={save} className="btn btn-primary">
          保存
        </button>
      </div>

      <div className="panel space-y-5">
        <h2 className="disp text-xl">緊急時のご案内(顧客LINE)</h2>
        <p className="note">
          お客様がLINEで「故障」「事故」「動かない」等のメッセージを送ると、AIの応答より先にこちらの連絡先を自動でご案内します。
          営業時間内は会社情報の電話番号を、営業時間外は下記の緊急連絡先(未設定ならJAF等ロードサービスの案内のみ)を返信します。
        </p>

        <label className="field-label">
          営業時間外の緊急連絡先(任意)
          <input
            className="input"
            placeholder="例: 090-0000-0000(担当者の携帯番号など)"
            value={settings.emergencyContactPhone ?? ''}
            onChange={(e) =>
              setSettings({ ...settings, emergencyContactPhone: e.target.value })
            }
          />
        </label>

        <button onClick={save} className="btn btn-primary">
          保存
        </button>
      </div>

      <div className="panel mb-4">
        <h2 className="disp text-xl mb-3">整備リマインド設定</h2>
        <p className="note mb-3">
          整備履歴に記録した内容(項目名がここでの名前と一致するもの)をもとに、次回の目安が近づいたお客様をLINEでご案内します。
          月数・距離のどちらか片方だけでも、両方でも設定できます(早い方を目安にします)。項目は自由に追加・削除できます。
        </p>

        {[...reminderTypes]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((type, i, sorted) => {
            const typeOpen = openReminderTypes.has(type.id);

            return (
              <div key={type.id} className="feerate-category mb-2">
                <div
                  className="feerate-category-head"
                  onClick={() => toggleReminderTypeOpen(type.id)}
                >
                  <span className="feerate-category-title">
                    {type.name}
                    <span className="feerate-count">
                      {type.intervalMonths ? `${type.intervalMonths}ヶ月` : '-'}
                      {type.intervalKm ? ` / ${type.intervalKm}km` : ''}
                    </span>
                  </span>
                  <span className={`feerate-chevron ${typeOpen ? 'is-open' : ''}`} aria-hidden>
                    ▾
                  </span>
                </div>

                {typeOpen && (
                  <div className="feerate-category-body" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1 mb-2">
                      <span className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => moveReminderType(type.id, -1)}
                          disabled={i === 0}
                          className="btn-icon"
                          style={{ padding: 0, lineHeight: 1, opacity: i === 0 ? 0.3 : 1 }}
                          title="上に移動"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => moveReminderType(type.id, 1)}
                          disabled={i === sorted.length - 1}
                          className="btn-icon"
                          style={{ padding: 0, lineHeight: 1, opacity: i === sorted.length - 1 ? 0.3 : 1 }}
                          title="下に移動"
                        >
                          ▼
                        </button>
                      </span>
                      <input
                        className="input"
                        value={type.name}
                        onChange={(e) => updateReminderTypeDraft(type.id, { name: e.target.value })}
                        onBlur={() => submitReminderType(type.id)}
                      />
                      <button
                        type="button"
                        onClick={() => removeReminderType(type.id)}
                        className="btn-icon"
                        title="この項目を削除"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="grid2">
                      <label className="field-label">
                        目安(ヶ月)
                        <input
                          className="input"
                          type="number"
                          placeholder="例: 6"
                          value={type.intervalMonths ?? ''}
                          onChange={(e) =>
                            updateReminderTypeDraft(type.id, {
                              intervalMonths: e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          onBlur={() => submitReminderType(type.id)}
                        />
                      </label>
                      <label className="field-label">
                        目安(km)
                        <input
                          className="input"
                          type="number"
                          step="100"
                          placeholder="例: 5000"
                          value={type.intervalKm ?? ''}
                          onChange={(e) =>
                            updateReminderTypeDraft(type.id, {
                              intervalKm: e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          onBlur={() => submitReminderType(type.id)}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

        <div className="feerate-category">
          <div className="feerate-category-body">
            <div className="text-xs text-[var(--muted)] mb-2">新しいリマインドを追加</div>
            <div className="flex items-center gap-1 mb-2">
              <input
                className="input"
                placeholder="項目名(例: バッテリー交換)"
                value={newReminderDraft.name}
                onChange={(e) => setNewReminderDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </div>
            <div className="grid2 mb-2">
              <label className="field-label">
                目安(ヶ月)
                <input
                  className="input"
                  type="number"
                  placeholder="例: 6"
                  value={newReminderDraft.intervalMonths}
                  onChange={(e) =>
                    setNewReminderDraft((d) => ({ ...d, intervalMonths: e.target.value }))
                  }
                />
              </label>
              <label className="field-label">
                目安(km)
                <input
                  className="input"
                  type="number"
                  step="100"
                  placeholder="例: 5000"
                  value={newReminderDraft.intervalKm}
                  onChange={(e) => setNewReminderDraft((d) => ({ ...d, intervalKm: e.target.value }))}
                />
              </label>
            </div>
            <button type="button" onClick={addReminderType} className="btn btn-ghost btn-sm">
              ＋追加
            </button>
          </div>
        </div>
      </div>

      {planInfo && (
        <div className="panel mb-4">
          <h2 className="disp text-xl mb-3">料金プラン</h2>

          {planInfo.current && (
            <div className="empty mb-4 text-left">
              現在：<span className="font-bold text-[var(--ink)]">{planInfo.current.limits.label}</span>
              {' '}(¥{planInfo.current.limits.priceYen.toLocaleString()}/月)
              　OCR利用：{planInfo.current.usedOcr}/{planInfo.current.limits.maxOcrPerMonth}件
            </div>
          )}

          <div className="grid2">
            {PLAN_ORDER.map((key) => {
              const plan = planInfo.plans[key];
              const isCurrent = planInfo.current?.plan === key;
              const planOpen = openPlanCards.has(key);

              return (
                <div key={key} className="feerate-category mb-2">
                  <div className="feerate-category-head" onClick={() => togglePlanCard(key)}>
                    <span
                      className="feerate-category-title"
                      style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          style={{
                            letterSpacing: '0.08em',
                            fontFamily: 'var(--font-mono, monospace)',
                            color: 'var(--blue)',
                          }}
                        >
                          {plan.label}
                        </span>
                        {key === 'STANDARD' && (
                          <span className="expbadge exp-ok text-xs">おすすめ</span>
                        )}
                        {isCurrent && <span className="expbadge exp-ok">利用中</span>}
                      </span>
                      <span className="mono text-lg font-normal">
                        ¥{plan.priceYen.toLocaleString()}
                        <span className="text-xs text-[var(--muted)]">/月</span>
                      </span>
                      {PLAN_TAGLINES[key] && (
                        <span
                          className="text-xs text-[var(--muted)] font-normal"
                          style={{ whiteSpace: 'normal' }}
                        >
                          {PLAN_TAGLINES[key]}
                        </span>
                      )}
                    </span>
                    <span className={`feerate-chevron ${planOpen ? 'is-open' : ''}`} aria-hidden>
                      ▾
                    </span>
                  </div>

                  {planOpen && (
                    <div className="feerate-category-body" onClick={(e) => e.stopPropagation()}>
                      {isCurrent && planInfo.current?.trialDaysRemaining != null && (
                        <button
                          onClick={() =>
                            alert(
                              `無料お試し期間中です。あと${planInfo.current.trialDaysRemaining}日で、一部の機能(交換時期の通知・LINE自動応答・Web予約受付など)が使えなくなります。`,
                            )
                          }
                          className="expbadge exp-warn mb-2"
                        >
                          ⚠️ まもなく使えなくなります
                        </button>
                      )}

                      <div className="text-xs text-[var(--muted)] space-y-1">
                        <div>OCR 月{plan.maxOcrPerMonth}件</div>
                        <div>顧客登録 {plan.maxCustomers ? `${plan.maxCustomers}件まで` : '無制限'}</div>
                        <div>利用者 {plan.maxUsers}名まで</div>
                        <div>{plan.predictiveMaintenance ? '✓' : '✕'} 交換時期の通知</div>
                        <div>{plan.aiChat ? '✓' : '✕'} LINE自動応答</div>
                        <div>{plan.lineHistoryView ? '✓' : '✕'} LINEメッセージ履歴</div>
                        <div>{plan.portalAccess ? '✓' : '✕'} 顧客ポータル</div>
                        <div>{plan.webReservation ? '✓' : '✕'} Web予約受付</div>
                      </div>

                      {isCurrent ? (
                        <div
                          className="btn btn-ghost btn-sm mt-3 w-full justify-center"
                          style={{ pointerEvents: 'none', opacity: 0.7 }}
                        >
                          現在のプラン
                        </div>
                      ) : (
                        <button
                          onClick={() => goToPaymentScreen(key)}
                          className="btn btn-blue btn-sm mt-3 w-full justify-center"
                        >
                          このプランに変更
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {planInfo.plans.DEMO && (
            <div className="veh mt-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold">
                    🎁 {planInfo.plans.DEMO.label}
                    <span className="ml-2 text-xs text-[var(--muted)]">
                      （先着{planInfo.demoSlots.capacity}社限定）
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-1" style={{ lineHeight: 1.6 }}>
                    全機能を無料でご利用いただけます。モニター終了または条件変更の際は、30日前までにお知らせします。
                    終了後は自動的に無料プランへ移行し、料金は発生しません。有料プランへの変更は、お客様ご自身のお申込み後にのみ行われます。
                  </p>
                  <div className="text-xs text-[var(--muted)] mt-1">
                    残り枠：{Math.max(planInfo.demoSlots.capacity - planInfo.demoSlots.used, 0)}
                    /{planInfo.demoSlots.capacity}
                  </div>
                </div>

                {planInfo.current?.plan === 'DEMO' && (
                  <span className="expbadge exp-ok">利用中</span>
                )}
              </div>

              {planInfo.current?.plan !== 'DEMO' && (
                <button
                  onClick={switchToDemo}
                  disabled={planInfo.demoSlots.used >= planInfo.demoSlots.capacity}
                  className="btn btn-primary btn-sm mt-3"
                >
                  {planInfo.demoSlots.used >= planInfo.demoSlots.capacity
                    ? '満枠です'
                    : '先行導入モニターに申し込む'}
                </button>
              )}

              {planInfo.monitorEndsAt && (
                <div className="expbadge exp-warn mt-3" style={{ display: 'block' }}>
                  ⚠️ 先行導入モニターは
                  {new Date(planInfo.monitorEndsAt).toLocaleDateString('ja-JP')}
                  に終了予定です。終了後は自動的に無料プランへ移行します。
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {planRequests.some((r) => r.status === 'PENDING') && (
        <div className="panel mb-4">
          <h2 className="disp text-xl mb-3">承認待ちのプラン変更申請</h2>

          {planRequests
            .filter((r) => r.status === 'PENDING')
            .map((r) => (
              <div key={r.id} className="minirow">
                <span className="l">
                  {r.targetPlan}プランへ変更（{PAYMENT_METHOD_LABELS[r.paymentMethod]}）
                </span>
                <span className="r">
                  <span className="expbadge">申請中(運営側の確認をお待ちください)</span>
                </span>
              </div>
            ))}
        </div>
      )}

      </div>

      <div className="flex justify-end mt-4 mb-8">
        <button onClick={logout} className="btn btn-blue">
          🚪 ログアウト
        </button>
      </div>
    </>
  );
}
