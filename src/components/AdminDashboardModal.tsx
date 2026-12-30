import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bot,
  Check,
  Copy,
  Eye,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Palette,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { formatSom } from '../data/hardwareData';
import type { OrderStatus } from '../utils/strictValidation';
import { BinokorLogoMark, type LogoPreset } from './BinokorLogo';

export interface PublicSiteSettings {
  brandName: string;
  tagline: string;
  heroKicker: string;
  logoPreset: LogoPreset;
  customLogoDataUrl: string;
  primaryRecipientUsername: string;
  primaryRecipientId: string;
  announcement: string;
}

interface BotAdminEntry {
  username: string;
  chatId: string;
  role: 'owner' | 'admin';
  active: boolean;
  addedAt: string;
  lastSeenAt?: string;
}

interface DashboardOrder {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  phone: string;
  region: string;
  address: string;
  payment: string;
  status: OrderStatus;
  total: number;
  items: Array<{ itemId: number; name: string; qty: number; unit: string; price: number }>;
}

interface ProductRankRow {
  id: number;
  name: string;
  categoryLabel: string;
  price: number;
  stock: number;
  unit: string;
  views: number;
  purchased: number;
  score: number;
}

interface DashboardPayload {
  metrics: {
    totalVisits: number;
    uniqueVisitors: number;
    totalOrders: number;
    totalRevenue: number;
    totalUnitsSold: number;
  };
  productRanking: ProductRankRow[];
  regionRanking: Array<{ region: string; orders: number }>;
  orders: DashboardOrder[];
  settings: PublicSiteSettings;
  botAdmins: BotAdminEntry[];
  botStatus: {
    tokenConfigured: boolean;
    online: boolean;
    username: string | null;
    webhookPath: string;
  };
}

interface Props {
  open: boolean;
  initialPasscode?: string;
  onClose: () => void;
  onSettingsUpdated: (next: PublicSiteSettings) => void;
  onOverridesUpdated: (overrides: Record<string, { price?: number; stock?: number }>) => void;
}

type AdminTab = 'stats' | 'branding' | 'bot' | 'products';

const ORDER_STATUSES: OrderStatus[] = ['Yangi', 'Tasdiqlangan', 'Yetkazilmoqda', 'Yakunlandi'];

export const AdminDashboardModal: React.FC<Props> = ({
  open,
  initialPasscode = '',
  onClose,
  onSettingsUpdated,
  onOverridesUpdated,
}) => {
  // Keep admin token strictly in React memory (never persisted in localStorage)
  const [token, setToken] = useState<string>('');
  const [setupRequired, setSetupRequired] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('stats');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Editable branding draft
  const [brandDraft, setBrandDraft] = useState<PublicSiteSettings | null>(null);
  // New Telegram admin inputs
  const [newAdminUser, setNewAdminUser] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [copiedHook, setCopiedHook] = useState(false);

  // Editable product draft map
  const [priceDrafts, setPriceDrafts] = useState<Record<number, string>>({});
  const [stockDrafts, setStockDrafts] = useState<Record<number, string>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const fetchDashboard = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const resp = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (resp.status === 401) {
        setToken('');
        setData(null);
        return;
      }
      const json = (await resp.json()) as { ok?: boolean } & DashboardPayload;
      if (json.ok) {
        setData(json);
        setBrandDraft({ ...json.settings });
        const pd: Record<number, string> = {};
        const sd: Record<number, string> = {};
        for (const row of json.productRanking) {
          pd[row.id] = String(row.price);
          sd[row.id] = String(row.stock);
        }
        setPriceDrafts(pd);
        setStockDrafts(sd);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setAuthError('');
    if (token) {
      void fetchDashboard(token);
      return;
    }
    void (async () => {
      try {
        const st = await fetch('/api/admin/status');
        const stJson = (await st.json()) as { setupRequired?: boolean };
        const needsSetup = Boolean(stJson.setupRequired);
        setSetupRequired(needsSetup);
        if (initialPasscode) {
          setPassInput(initialPasscode);
          // Attempt login automatically if already configured
          if (!needsSetup) {
            const loginResp = await fetch('/api/admin/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ passcode: initialPasscode }),
            });
            const loginJson = (await loginResp.json()) as { ok?: boolean; token?: string; error?: string };
            if (loginJson.ok && loginJson.token) {
              setToken(loginJson.token);
              setPassInput('');
              void fetchDashboard(loginJson.token);
            } else if (loginJson.error) {
              setAuthError(loginJson.error);
            }
          }
        }
      } catch {
        setAuthError('Server bilan aloqa o‘rnatilmadi.');
      }
    })();
  }, [open, token, initialPasscode, fetchDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const candidate = passInput.trim();
    if (candidate.length < 4) {
      setAuthError('Parolni kiriting (kamida 6 ta belgi tavsiya etiladi).');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: candidate }),
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
        setupRequired?: boolean;
      };
      if (json.ok && json.token) {
        setSetupRequired(false);
        setToken(json.token);
        setPassInput('');
        void fetchDashboard(json.token);
      } else {
        if (json.setupRequired) setSetupRequired(true);
        setAuthError(json.error || 'Kirish amalga oshmadi.');
      }
    } catch {
      setAuthError('Server xatoligi yuz berdi.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken('');
    setData(null);
    onClose();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandDraft || !token) return;
    const resp = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(brandDraft),
    });
    const json = (await resp.json()) as { ok?: boolean; settings?: PublicSiteSettings; error?: string };
    if (json.ok && json.settings) {
      onSettingsUpdated(json.settings);
      setBrandDraft({ ...json.settings });
      setData((prev) => (prev ? { ...prev, settings: json.settings! } : prev));
      showToast('Sayt va logo sozlamalari saqlandi!');
    } else {
      showToast(json.error || 'Saqlashda xatolik.');
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !brandDraft) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Faqat PNG, JPG yoki WEBP rasm yuklang.');
      return;
    }
    if (file.size > 600 * 1024) {
      showToast('Rasm hajmi 600 KB dan oshmasligi kerak.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrandDraft((prev) => (prev ? { ...prev, customLogoDataUrl: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    if (!token) return;
    const resp = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = (await resp.json()) as { ok?: boolean; order?: DashboardOrder };
    if (json.ok && json.order) {
      setData((prev) =>
        prev
          ? { ...prev, orders: prev.orders.map((o) => (o.id === orderId ? json.order! : o)) }
          : prev,
      );
      showToast(`#${orderId} holati: ${nextStatus}`);
    }
  };

  const handleAddBotAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const resp = await fetch('/api/admin/telegram/admins', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ username: newAdminUser, chatId: newAdminId }),
    });
    const json = (await resp.json()) as { ok?: boolean; botAdmins?: BotAdminEntry[]; error?: string };
    if (json.ok && json.botAdmins) {
      setData((prev) => (prev ? { ...prev, botAdmins: json.botAdmins! } : prev));
      setNewAdminUser('');
      setNewAdminId('');
      showToast('Telegram admin qo‘shildi!');
    } else {
      showToast(json.error || 'Qo‘shib bo‘lmadi.');
    }
  };

  const handleRemoveBotAdmin = async (username: string) => {
    if (!token) return;
    const resp = await fetch(`/api/admin/telegram/admins/${encodeURIComponent(username)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await resp.json()) as { ok?: boolean; botAdmins?: BotAdminEntry[] };
    if (json.ok && json.botAdmins) {
      setData((prev) => (prev ? { ...prev, botAdmins: json.botAdmins! } : prev));
      showToast(`@${username} o‘chirildi.`);
    }
  };

  const handleRegisterWebhook = async () => {
    if (!token) return;
    const resp = await fetch('/api/admin/telegram/webhook', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const json = (await resp.json()) as { ok?: boolean; error?: string; description?: string };
    if (json.ok) {
      showToast('Telegram webhook muvaffaqiyatli ulandi!');
    } else {
      showToast(json.error || json.description || 'Webhook ulanmadi.');
    }
  };

  const handleSaveProduct = async (itemId: number) => {
    if (!token) return;
    const price = Number(priceDrafts[itemId]);
    const stock = Number(stockDrafts[itemId]);
    const resp = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ itemId, price, stock }),
    });
    const json = (await resp.json()) as {
      ok?: boolean;
      productOverrides?: Record<string, { price?: number; stock?: number }>;
      error?: string;
    };
    if (json.ok && json.productOverrides) {
      onOverridesUpdated(json.productOverrides);
      showToast('Mahsulot narxi va qoldig‘i yangilandi!');
      void fetchDashboard(token);
    } else {
      showToast(json.error || 'Yangilab bo‘lmadi.');
    }
  };

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    const q = orderSearch.trim().toLowerCase();
    if (!q) return data.orders;
    return data.orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        `${o.firstName} ${o.lastName}`.toLowerCase().includes(q) ||
        o.region.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q),
    );
  }, [data, orderSearch]);

  const maxRankScore = useMemo(() => {
    if (!data || data.productRanking.length === 0) return 1;
    return Math.max(1, ...data.productRanking.map((r) => r.score));
  }, [data]);

  const webhookFullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/telegram/webhook` : '/api/telegram/webhook';

  if (!open) return null;

  return (
    <div
      className="admin-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Binokor Admin Dashboard"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-shell">
        <div className="admin-topbar">
          <div className="flex items-center gap-3">
            <BinokorLogoMark
              size={34}
              preset={data?.settings.logoPreset || 'classic'}
              customLogoUrl={data?.settings.customLogoDataUrl}
            />
            <div>
              <div className="font-black text-base text-[#122d4c] leading-none">
                {data?.settings.brandName || 'BINOKOR'} · Admin Dashboard
              </div>
              <div className="text-[11px] mono text-[#7c6a57] mt-0.5">
                {token ? 'Boshqaruv paneli faol' : setupRequired ? 'Birinchi marta parol o‘rnatish' : 'Himoyalangan kirish'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button className="admin-icon-btn" onClick={() => void handleLogout()} title="Chiqish">
                <LogOut size={16} />
              </button>
            )}
            <button className="admin-icon-btn" onClick={onClose} aria-label="Yopish">
              <X size={18} />
            </button>
          </div>
        </div>

        {!token ? (
          <form className="admin-login-box" onSubmit={(e) => void handleAuthSubmit(e)}>
            <div className="w-12 h-12 rounded-2xl bg-[#122d4c] text-[#ebd7b8] flex items-center justify-center mx-auto mb-3 shadow-md">
              <KeyRound size={22} />
            </div>
            <h2 className="font-black text-xl text-[#122d4c] text-center">
              {setupRequired ? 'Admin parolini yarating' : 'Admin panelga kirish'}
            </h2>
            <p className="text-xs text-[#6a5d4f] text-center mt-1.5 max-w-sm mx-auto leading-relaxed">
              {setupRequired
                ? 'Serverda hali ADMIN_PASSCODE belgilanmagan. Birinchi kirishda o‘zingizning kuchli admin parolingizni xavfsiz shifrlangan holda o‘rnating.'
                : 'Dashboard, statistika, logo va Telegram bot adminlarini boshqarish uchun parolni kiriting.'}
            </p>
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder={setupRequired ? 'Yangi admin paroli (kamida 6 belgi)' : 'Admin paroli'}
              className="admin-input mt-4"
              autoFocus
            />
            {authError && (
              <div className="text-xs font-bold text-[#c84c31] mt-2 text-center">{authError}</div>
            )}
            <button type="submit" className="sk-btn-primary w-full mt-4" disabled={authBusy}>
              <ShieldCheck size={16} />
              <span>{authBusy ? 'Tekshirilmoqda...' : setupRequired ? 'Parolni o‘rnatish va kirish' : 'Kirish'}</span>
            </button>
          </form>
        ) : (
          <div className="admin-body">
            {/* Tabs */}
            <div className="admin-tabs" role="tablist">
              {[
                { id: 'stats' as AdminTab, label: 'Reyting & Buyurtma', icon: BarChart3 },
                { id: 'branding' as AdminTab, label: 'Logo & Sayt', icon: Palette },
                { id: 'bot' as AdminTab, label: 'Telegram Bot & Admin', icon: Bot },
                { id: 'products' as AdminTab, label: 'Narx & Qoldiq', icon: Package },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    className={`admin-tab ${tab === t.id ? 'active' : ''}`}
                    onClick={() => setTab(t.id)}
                  >
                    <Icon size={15} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {toast && <div className="admin-toast">{toast}</div>}

            {loading && !data ? (
              <div className="py-16 text-center text-sm text-[#7c6a57]">Yuklanmoqda...</div>
            ) : data ? (
              <>
                {tab === 'stats' && (
                  <div className="space-y-5">
                    {/* KPI cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="admin-kpi">
                        <div className="admin-kpi-ico"><Eye size={17} /></div>
                        <div className="text-[11px] text-[#7c6a57] font-semibold">Jami tashriflar</div>
                        <div className="font-black text-2xl text-[#122d4c] tabular-nums">{data.metrics.totalVisits}</div>
                      </div>
                      <div className="admin-kpi">
                        <div className="admin-kpi-ico"><Users size={17} /></div>
                        <div className="text-[11px] text-[#7c6a57] font-semibold">Noyob ko‘ruvchilar</div>
                        <div className="font-black text-2xl text-[#122d4c] tabular-nums">{data.metrics.uniqueVisitors}</div>
                      </div>
                      <div className="admin-kpi">
                        <div className="admin-kpi-ico"><ShoppingBag size={17} /></div>
                        <div className="text-[11px] text-[#7c6a57] font-semibold">Buyurtmalar</div>
                        <div className="font-black text-2xl text-[#122d4c] tabular-nums">{data.metrics.totalOrders}</div>
                      </div>
                      <div className="admin-kpi highlight">
                        <div className="admin-kpi-ico gold"><Trophy size={17} /></div>
                        <div className="text-[11px] text-[#f3dfc2] font-semibold">Jami tushum</div>
                        <div className="font-black text-xl text-[#fffdf8] tabular-nums">
                          {formatSom(data.metrics.totalRevenue)} so‘m
                        </div>
                      </div>
                    </div>

                    {/* Product Leaderboard + Region Ranking */}
                    <div className="grid lg:grid-cols-2 gap-4">
                      <div className="admin-card">
                        <h3 className="font-black text-sm text-[#122d4c] flex items-center gap-2 mb-3">
                          <Trophy size={16} className="text-[#b88952]" />
                          <span>Top mahsulotlar reytingi</span>
                        </h3>
                        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                          {data.productRanking.slice(0, 8).map((row, idx) => (
                            <div key={row.id} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-bold text-[#122d4c] truncate">
                                  <span className="mono text-[#a07645] mr-1.5">#{idx + 1}</span>
                                  {row.name}
                                </span>
                                <span className="mono text-[11px] text-[#6a5d4f] shrink-0">
                                  {row.purchased} sotildi · {row.views} ko‘rildi
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#e8dccb] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#122d4c] via-[#1e4d82] to-[#c79e69]"
                                  style={{ width: `${Math.max(6, (row.score / maxRankScore) * 100)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="admin-card">
                        <h3 className="font-black text-sm text-[#122d4c] flex items-center gap-2 mb-3">
                          <MapPin size={16} className="text-[#1e4d82]" />
                          <span>Viloyatlar bo‘yicha reyting</span>
                        </h3>
                        {data.regionRanking.length === 0 ? (
                          <div className="text-xs text-[#7c6a57] py-8 text-center">
                            Hali viloyat kesimida buyurtmalar tushmagan.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {data.regionRanking.map((rg) => (
                              <div key={rg.region} className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f5ece0] border border-[#e3d4be]">
                                <span className="text-xs font-bold text-[#122d4c]">{rg.region}</span>
                                <span className="mono text-xs font-bold text-[#1e4d82]">{rg.orders} ta</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Recent Orders with Code Search */}
                    <div className="admin-card">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h3 className="font-black text-sm text-[#122d4c]">
                          Buyurtmalar ({filteredOrders.length})
                        </h3>
                        <div className="relative w-full sm:w-64">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a7864]" />
                          <input
                            type="text"
                            value={orderSearch}
                            onChange={(e) => setOrderSearch(e.target.value)}
                            placeholder="BNK-123456, ism, viloyat..."
                            className="admin-input pl-9 h-9 text-xs"
                          />
                        </div>
                      </div>

                      {filteredOrders.length === 0 ? (
                        <div className="text-xs text-[#7c6a57] py-6 text-center">
                          Buyurtmalar topilmadi.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {filteredOrders.map((o) => (
                            <div key={o.id} className="admin-order-row">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="mono text-xs font-bold text-[#1e4d82]">#{o.id}</span>
                                  <span className="font-bold text-xs text-[#122d4c]">
                                    {o.firstName} {o.lastName}
                                  </span>
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#e8d8c0] text-[#122d4c] font-semibold">
                                    {o.region}
                                  </span>
                                </div>
                                <div className="text-[11px] mono text-[#6a5d4f] mt-0.5 truncate">
                                  {o.phone} · {o.address} · {o.createdAt}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-black text-xs text-[#122d4c] tabular-nums">
                                  {formatSom(o.total)} so‘m
                                </span>
                                <select
                                  value={o.status}
                                  onChange={(e) => void handleStatusChange(o.id, e.target.value as OrderStatus)}
                                  className="admin-select"
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>{st}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {tab === 'branding' && brandDraft && (
                  <form className="space-y-4" onSubmit={(e) => void handleSaveSettings(e)}>
                    <div className="admin-card space-y-4">
                      <h3 className="font-black text-sm text-[#122d4c]">Sayt logosi va brend sozlamalari</h3>
                      <div className="flex flex-wrap items-center gap-4">
                        <BinokorLogoMark
                          size={58}
                          preset={brandDraft.logoPreset}
                          customLogoUrl={brandDraft.customLogoDataUrl}
                        />
                        <div className="flex flex-wrap gap-2">
                          {(['classic', 'blue', 'gold', 'minimal'] as LogoPreset[]).map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setBrandDraft({ ...brandDraft, logoPreset: p, customLogoDataUrl: '' })}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                                brandDraft.logoPreset === p && !brandDraft.customLogoDataUrl
                                  ? 'bg-[#122d4c] text-[#fffdf8] border-[#122d4c]'
                                  : 'bg-[#f5ece0] text-[#122d4c] border-[#d6c3aa]'
                              }`}
                            >
                              {p.toUpperCase()}
                            </button>
                          ))}
                          <label className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ebd7b8] text-[#122d4c] border border-[#c7a16d] inline-flex items-center gap-1.5 cursor-pointer">
                            <Upload size={13} />
                            <span>Rasm yuklash</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={handleLogoFileChange}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="admin-label">
                          <span>Sayt nomi</span>
                          <input
                            className="admin-input"
                            value={brandDraft.brandName}
                            onChange={(e) => setBrandDraft({ ...brandDraft, brandName: e.target.value })}
                          />
                        </label>
                        <label className="admin-label">
                          <span>Hero yuqori yozuvi</span>
                          <input
                            className="admin-input"
                            value={brandDraft.heroKicker}
                            onChange={(e) => setBrandDraft({ ...brandDraft, heroKicker: e.target.value })}
                          />
                        </label>
                      </div>

                      <label className="admin-label">
                        <span>Sayt shiori</span>
                        <input
                          className="admin-input"
                          value={brandDraft.tagline}
                          onChange={(e) => setBrandDraft({ ...brandDraft, tagline: e.target.value })}
                        />
                      </label>

                      <label className="admin-label">
                        <span>E‘lon matni</span>
                        <input
                          className="admin-input"
                          value={brandDraft.announcement}
                          onChange={(e) => setBrandDraft({ ...brandDraft, announcement: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="admin-card space-y-3">
                      <h3 className="font-black text-sm text-[#122d4c]">Buyurtma qabul qiluvchi</h3>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="admin-label">
                          <span>Telegram @username</span>
                          <input
                            className="admin-input"
                            value={brandDraft.primaryRecipientUsername}
                            onChange={(e) =>
                              setBrandDraft({ ...brandDraft, primaryRecipientUsername: e.target.value })
                            }
                            placeholder="Odilbek_bekmurodov"
                          />
                        </label>
                        <label className="admin-label">
                          <span>Telegram Chat ID</span>
                          <input
                            className="admin-input mono"
                            value={brandDraft.primaryRecipientId}
                            onChange={(e) =>
                              setBrandDraft({ ...brandDraft, primaryRecipientId: e.target.value })
                            }
                            placeholder="184068969"
                          />
                        </label>
                      </div>
                    </div>

                    <button type="submit" className="sk-btn-primary">
                      <Check size={16} />
                      <span>O‘zgarishlarni saqlash</span>
                    </button>
                  </form>
                )}

                {tab === 'bot' && (
                  <div className="space-y-4">
                    <div className="admin-card">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-black text-[#122d4c]">Telegram Bot holati</div>
                          <div className="text-xs text-[#6a5d4f] mt-0.5">
                            {data.botStatus.tokenConfigured
                              ? `Token ulangan ${data.botStatus.username ? `(@${data.botStatus.username})` : ''} · qotmasdan asinxron ishlaydi`
                              : 'Serverga TELEGRAM_BOT_TOKEN ulanishi kutilmoqda (Secrets bo‘limiga qo‘shilsa avtomatik ishga tushadi).'}
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            data.botStatus.tokenConfigured
                              ? 'bg-[#d9f0e2] text-[#175e3c]'
                              : 'bg-[#f1dec0] text-[#7c5323]'
                          }`}
                        >
                          {data.botStatus.tokenConfigured ? 'Faol' : 'Ulanish kutilmoqda'}
                        </span>
                      </div>

                      <div className="mt-3 p-3 rounded-xl bg-[#f5ece0] border border-[#e3d4be] flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] mono text-[#7c6a57]">Webhook manzili:</div>
                          <div className="text-xs mono font-semibold text-[#122d4c] truncate">{webhookFullUrl}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="sk-btn-tan h-8 px-3 text-xs"
                            onClick={() => {
                              void navigator.clipboard.writeText(webhookFullUrl);
                              setCopiedHook(true);
                              setTimeout(() => setCopiedHook(false), 1800);
                            }}
                          >
                            {copiedHook ? <Check size={13} /> : <Copy size={13} />}
                            <span>{copiedHook ? 'Nusxalandi' : 'Nusxa'}</span>
                          </button>
                          <button
                            type="button"
                            className="sk-btn-primary h-8 px-3 text-xs"
                            onClick={() => void handleRegisterWebhook()}
                            disabled={!data.botStatus.tokenConfigured}
                          >
                            Webhook ulash
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="admin-card space-y-3">
                      <h3 className="font-black text-sm text-[#122d4c]">
                        Bot adminlari (xaridlar faqat shularga boradi)
                      </h3>
                      <p className="text-xs text-[#6a5d4f]">
                        @Islomxonow botga <span className="mono font-bold">/start</span> bosishi bilanoq uning chat IDsi avtomatik saqlanib admin sifatida faollashadi.
                      </p>

                      <div className="space-y-2">
                        {data.botAdmins.map((adm) => (
                          <div
                            key={adm.username}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#f5ece0] border border-[#e3d4be]"
                          >
                            <div>
                              <div className="font-bold text-xs text-[#122d4c]">
                                @{adm.username}
                                <span className="ml-2 text-[10px] mono uppercase px-2 py-0.5 rounded-full bg-[#122d4c] text-[#f3dfc2]">
                                  {adm.role}
                                </span>
                              </div>
                              <div className="text-[11px] mono text-[#6a5d4f] mt-0.5">
                                {adm.chatId ? `Chat ID: ${adm.chatId} · ✅ Ulangan` : 'Chat ID: /start kutilmoqda'}
                              </div>
                            </div>
                            {adm.role !== 'owner' && (
                              <button
                                className="p-2 rounded-lg text-[#c84c31] hover:bg-[#fae2dc]"
                                onClick={() => void handleRemoveBotAdmin(adm.username)}
                                aria-label="O‘chirish"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <form className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 pt-2" onSubmit={(e) => void handleAddBotAdmin(e)}>
                        <input
                          className="admin-input h-10 text-xs"
                          value={newAdminUser}
                          onChange={(e) => setNewAdminUser(e.target.value)}
                          placeholder="@yangi_admin"
                        />
                        <input
                          className="admin-input h-10 text-xs mono"
                          value={newAdminId}
                          onChange={(e) => setNewAdminId(e.target.value)}
                          placeholder="Chat ID (ixtiyoriy)"
                        />
                        <button type="submit" className="sk-btn-primary h-10 px-4 text-xs">
                          <Plus size={14} />
                          <span>Qo‘shish</span>
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {tab === 'products' && (
                  <div className="admin-card">
                    <h3 className="font-black text-sm text-[#122d4c] mb-3">
                      Mahsulotlar narxi va qoldig‘ini boshqarish
                    </h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                      {data.productRanking.map((row) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr_0.8fr_auto] items-center gap-2 px-3 py-2 rounded-xl bg-[#f5ece0] border border-[#e3d4be]"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#122d4c] truncate">{row.name}</div>
                            <div className="text-[10px] text-[#7c6a57]">{row.categoryLabel} · {row.unit}</div>
                          </div>
                          <input
                            type="number"
                            className="admin-input h-9 text-xs mono"
                            value={priceDrafts[row.id] ?? String(row.price)}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({ ...prev, [row.id]: e.target.value }))
                            }
                            aria-label={`${row.name} narxi`}
                          />
                          <input
                            type="number"
                            className="admin-input h-9 text-xs mono"
                            value={stockDrafts[row.id] ?? String(row.stock)}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [row.id]: e.target.value }))
                            }
                            aria-label={`${row.name} qoldig‘i`}
                          />
                          <button
                            className="sk-btn-primary h-9 px-3 text-xs"
                            onClick={() => void handleSaveProduct(row.id)}
                          >
                            Saqlash
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
