import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { 
  ShieldCheck, 
  Search, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  LogOut, 
  TrendingUp, 
  Calendar, 
  Phone, 
  MessageCircle, 
  DollarSign, 
  Clock, 
  Sliders, 
  RefreshCw, 
  User, 
  Briefcase 
} from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const ADMIN_PIN = '2727';

  useEffect(() => {
    const sessionAuth = sessionStorage.getItem('cara_auth');
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
      fetchAppointments();
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAuthenticated(true);
      sessionStorage.setItem('cara_auth', 'true');
      fetchAppointments();
    } else {
      alert('Hatalı PIN Kodu! Lütfen tekrar deneyin.');
      setPinInput('');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('cara_auth');
  };

  // Supabase'den randevuları çek
  const fetchAppointments = async () => {
    if (!supabase) {
      setAppointments(getDemoAppointments());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      setAppointments(data || []);
    } catch (err) {
      console.error('Randevular çekilirken hata:', err);
      setAppointments(getDemoAppointments());
    } finally {
      setLoading(false);
    }
  };

  // Durum güncelleme (Bekliyor, Tamamlandı, İptal)
  const updateStatus = async (e, id, newStatus) => {
    e.stopPropagation(); // Kart tıklama olayını engelle
    
    if (!supabase) {
      setAppointments(appointments.map(app => app.id === id ? { ...app, status: newStatus } : app));
      return;
    }

    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      setAppointments(appointments.map(app => app.id === id ? { ...app, status: newStatus } : app));
      
      // Detay modalı açıksa onun da durumunu güncelle
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment({ ...selectedAppointment, status: newStatus });
      }
    } catch (err) {
      console.error('Durum güncellenirken hata:', err);
    }
  };

  // Randevuyu kalıcı olarak silme
  const deleteAppointment = async (e, id) => {
    e.stopPropagation(); // Kart tıklama olayını engelle
    if (!window.confirm('Bu randevu kaydını kalıcı olarak silmek istediğinize emin misiniz?')) return;

    if (!supabase) {
      setAppointments(appointments.filter(app => app.id !== id));
      if (selectedAppointment && selectedAppointment.id === id) setSelectedAppointment(null);
      return;
    }

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAppointments(appointments.filter(app => app.id !== id));
      if (selectedAppointment && selectedAppointment.id === id) setSelectedAppointment(null);
    } catch (err) {
      console.error('Silme hatası:', err);
    }
  };

  // Müşteriye WhatsApp randevu hatırlatması gönderme
  const sendReminder = (e, app) => {
    e.stopPropagation();
    const message = `Merhaba ${app.customer_name},\nBora Auto Detailing dükkanımızda ${app.appointment_date} günü saat ${app.appointment_time} için planlanmış olan randevunuzu (Randevu No: ${app.appointment_code}) hatırlatmak isteriz. Aracınız hazır olana kadar işlemlerinizi takip edebilirsiniz. Görüşmek üzere!`;
    const encoded = encodeURIComponent(message);
    const cleanPhone = '90' + app.customer_phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  };

  // Demo Veri Seti (Supabase bağlanmadığında devreye girer)
  const getDemoAppointments = () => [
    {
      id: 1,
      customer_name: 'Bora Kaya',
      customer_phone: '0543 272 7527',
      plate: '34 BORA 527',
      appointment_code: 'Z5K93840',
      services: ['Seramik Kaplama', 'Binek (Sedan)'],
      appointment_date: '10 Haziran Çarşamba',
      appointment_time: '14:00',
      total_price: 15550,
      status: 'Bekliyor'
    },
    {
      id: 2,
      customer_name: 'Ahmet Yılmaz',
      customer_phone: '0532 111 2233',
      plate: '27 AY 888',
      appointment_code: 'B2P98301',
      services: ['Pasta Cila (SUV Araç)'],
      appointment_date: '9 Haziran Salı',
      appointment_time: '18:00',
      total_price: 10000,
      status: 'Tamamlandı'
    },
    {
      id: 3,
      customer_name: 'Can Demir',
      customer_phone: '0505 444 5566',
      plate: '06 ANK 06',
      appointment_code: 'D9J84920',
      services: ['Cam Filmi', 'Detay Temizlik'],
      appointment_date: '12 Haziran Cuma',
      appointment_time: '12:00',
      total_price: 11000,
      status: 'Bekliyor'
    }
  ];

  // Arama ve Filtreleme
  const filteredAppointments = appointments.filter(app => {
    const matchesSearch = 
      app.plate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.appointment_code.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // İSTATİSTİK HESAPLAMALARI
  const totalEarnings = appointments
    .filter(app => app.status === 'Tamamlandı')
    .reduce((sum, app) => sum + Number(app.total_price), 0);

  const pendingCount = appointments.filter(app => app.status === 'Bekliyor').length;
  const completedCount = appointments.filter(app => app.status === 'Tamamlandı').length;
  const cancelledCount = appointments.filter(app => app.status === 'İptal').length;

  // Hizmet popülerlik analizi hesaplama
  const serviceStats = {};
  appointments.forEach(app => {
    if (app.services) {
      app.services.forEach(srv => {
        serviceStats[srv] = (serviceStats[srv] || 0) + 1;
      });
    }
  });

  const sortedServices = Object.entries(serviceStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5); // En popüler ilk 5 hizmet

  const maxServiceCount = Math.max(...Object.values(serviceStats), 1);

  return (
    <div className="admin-container">
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>

      {/* -------------------- GİRİŞ EKRANI (LOGIN SCREEN) -------------------- */}
      {!isAuthenticated ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '16px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '380px', padding: '32px 24px', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(0, 229, 255, 0.2)' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(0,229,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: 'var(--primary)' }}>
              <ShieldCheck size={28} className="pulse-glow" />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: '900', marginBottom: '8px', letterSpacing: '0.5px' }}>Bora Auto</h1>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Randevuları yönetmek ve veritabanını izlemek için yönetici PIN kodunuzu girin.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input
                type="password"
                placeholder="Yönetici PIN Kodu"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '8px',
                  border: '1.5px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.4)',
                  color: '#fff',
                  fontSize: '16px',
                  textAlign: 'center',
                  letterSpacing: '5px',
                  outline: 'none',
                  transition: 'var(--transition-smooth)'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
              <button
                type="submit"
                className="btn-primary shimmer-btn scale-active"
                style={{ padding: '14px', fontSize: '15px', width: '100%' }}
              >
                Yönetici Girişi Yap
              </button>
            </form>
            <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)' }}>
              Varsayılan Giriş PIN Kodu: <strong>2727</strong>
            </div>
          </div>
        </div>
      ) : (
        /* -------------------- DASHBOARD & MANAGEMENT SCREEN -------------------- */
        <div className="animate-fade-in">
          
          {/* Üst Bar */}
          <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--secondary)', boxShadow: '0 0 10px var(--secondary)' }}></div>
              <div>
                <h1 style={{ fontSize: '18px', fontWeight: '900', letterSpacing: '0.5px' }}>BORA AUTO DETAILING</h1>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Masaüstü Yönetim Kontrol Merkezi</span>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button 
                onClick={fetchAppointments} 
                className="btn-secondary" 
                style={{ padding: '8px 12px', borderRadius: '6px', fontSize: '12px' }}
                title="Verileri Yenile"
              >
                <RefreshCw size={14} /> Yenile
              </button>
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(255,0,0,0.1)',
                  border: '1px solid rgba(255,0,0,0.15)',
                  color: '#ff4444',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <LogOut size={14} /> Çıkış
              </button>
            </div>
          </div>

          {/* İstatistikler HUD Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            
            {/* Toplam Kazanç */}
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '3px solid var(--secondary)' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Ciro (Tamamlanan)</span>
                <h2 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--secondary)', marginTop: '4px' }}>{totalEarnings} TL</h2>
              </div>
              <div style={{ color: 'var(--secondary)', opacity: 0.8 }}><DollarSign size={28} /></div>
            </div>

            {/* Bekleyen Randevular */}
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '3px solid var(--primary)' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Bekleyen İşler</span>
                <h2 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--primary)', marginTop: '4px' }}>{pendingCount} Adet</h2>
              </div>
              <div style={{ color: 'var(--primary)', opacity: 0.8 }}><Clock size={28} /></div>
            </div>

            {/* Biten Randevular */}
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '3px solid var(--secondary)' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Biten Hizmetler</span>
                <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#fff', marginTop: '4px' }}>{completedCount} Adet</h2>
              </div>
              <div style={{ color: 'var(--secondary)', opacity: 0.8 }}><CheckCircle2 size={28} /></div>
            </div>

            {/* İptaller */}
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: '3px solid #ff4444' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>İptal Edilenler</span>
                <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#ff4444', marginTop: '4px' }}>{cancelledCount} Adet</h2>
              </div>
              <div style={{ color: '#ff4444', opacity: 0.8 }}><XCircle size={28} /></div>
            </div>

          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '80px' }}>
            
            {/* Popüler Hizmet Analizi Grafiği */}
            {appointments.length > 0 && (
              <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={16} /> En Popüler Hizmetler Analizi
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {sortedServices.map(([srv, count]) => {
                    const percent = Math.round((count / maxServiceCount) * 100);
                    return (
                      <div key={srv}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ fontWeight: '600' }}>{srv}</span>
                          <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>{count} işlem</span>
                        </div>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${percent}%`, background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '4px' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Arama, Filtreleme ve Randevu Listesi */}
            <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '800' }}>Randevu Takip Listesi</h3>
                
                {/* Filtre ve Arama HUD */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end', maxWidth: '600px' }}>
                  {/* Arama */}
                  <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
                    <input
                      type="text"
                      placeholder="Plaka, İsim veya Randevu Kodu Ara..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 10px 10px 34px',
                        borderRadius: '6px',
                        border: '1px solid rgba(255,255,255,0.08)',
                        background: 'rgba(0,0,0,0.35)',
                        color: '#fff',
                        fontSize: '12.5px',
                        outline: 'none'
                      }}
                    />
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  
                  {/* Durum Seçici */}
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                      padding: '10px',
                      borderRadius: '6px',
                      border: '1px solid rgba(255,255,255,0.08)',
                      background: 'rgba(0,0,0,0.35)',
                      color: '#fff',
                      fontSize: '12.5px',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="all">Tüm Durumlar</option>
                    <option value="Bekliyor">Bekliyor</option>
                    <option value="Tamamlandı">Tamamlandı</option>
                    <option value="İptal">İptal</option>
                  </select>
                </div>
              </div>

              {/* Randevular Listesi */}
              {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                  Yükleniyor...
                </div>
              ) : filteredAppointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                  Aradığınız kriterlere uygun randevu bulunamadı.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                  {filteredAppointments.map(app => (
                    <div
                      key={app.id}
                      onClick={() => {
                        setSelectedAppointment(app);
                        setIsFlipped(false);
                      }}
                      className="glass-panel scale-active"
                      style={{
                        padding: '16px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        borderLeft: app.status === 'Tamamlandı' 
                          ? '4px solid var(--secondary)' 
                          : app.status === 'İptal' 
                            ? '4px solid #ff4444' 
                            : '4px solid var(--primary)',
                        background: 'rgba(10, 12, 18, 0.6)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '220px'
                      }}
                    >
                      {/* Kart Üst Bilgisi */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{
                            background: '#fff',
                            border: '1.5px solid #000',
                            color: '#000',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '900',
                            letterSpacing: '0.5px'
                          }}>
                            {app.plate}
                          </span>
                          <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                            Kod: <span style={{ color: 'var(--primary)' }}>{app.appointment_code}</span>
                          </span>
                        </div>

                        {/* Müşteri Adı ve Telefonu */}
                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <User size={13} style={{ color: 'var(--primary)' }} /> {app.customer_name}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          📞 {app.customer_phone}
                        </div>

                        {/* Tarih ve Zaman */}
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} /> {app.appointment_date} | {app.appointment_time}
                        </div>

                        {/* Seçilen Hizmetler */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '10px' }}>
                          {app.services && app.services.slice(0, 2).map((srv, idx) => (
                            <span key={idx} style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)', fontSize: '9px', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.04)' }}>
                              {srv}
                            </span>
                          ))}
                          {app.services && app.services.length > 2 && (
                            <span style={{ color: 'var(--primary)', fontSize: '9px', padding: '2px 0' }}>+{app.services.length - 2} daha</span>
                          )}
                        </div>
                      </div>

                      {/* Kart Alt Bilgisi ve Aksiyon Butonları */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                        <div>
                          <span style={{ fontSize: '12.5px', fontWeight: '800', color: 'var(--secondary)' }}>{app.total_price} TL</span>
                        </div>

                        {/* Hızlı Aksiyon İkonları */}
                        <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                          <a 
                            href={`tel:${app.customer_phone}`}
                            className="scale-active"
                            style={{
                              background: 'rgba(0, 229, 255, 0.08)',
                              border: 'none',
                              color: 'var(--primary)',
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="Müşteriyi Ara"
                          >
                            <Phone size={13} />
                          </a>
                          
                          <button
                            onClick={(e) => sendReminder(e, app)}
                            className="scale-active"
                            style={{
                              background: 'rgba(57, 255, 20, 0.08)',
                              border: 'none',
                              color: 'var(--secondary)',
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="WhatsApp Hatırlatması Gönder"
                          >
                            <MessageCircle size={13} />
                          </button>

                          {app.status === 'Bekliyor' && (
                            <>
                              <button
                                onClick={(e) => updateStatus(e, app.id, 'Tamamlandı')}
                                className="scale-active"
                                style={{
                                  background: 'rgba(57, 255, 20, 0.12)',
                                  border: 'none',
                                  color: 'var(--secondary)',
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '6px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer'
                                }}
                                title="Bitti Olarak İşaretle"
                              >
                                <CheckCircle2 size={13} />
                              </button>
                              <button
                                onClick={(e) => updateStatus(e, app.id, 'İptal')}
                                className="scale-active"
                                style={{
                                  background: 'rgba(255, 68, 68, 0.12)',
                                  border: 'none',
                                  color: '#ff4444',
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '6px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer'
                                }}
                                title="İptal Et"
                              >
                                <XCircle size={13} />
                              </button>
                            </>
                          )}
                          
                          <button
                            onClick={(e) => deleteAppointment(e, app.id)}
                            className="scale-active"
                            style={{
                              background: 'rgba(255,255,255,0.03)',
                              border: 'none',
                              color: 'var(--text-muted)',
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="Kayıt Sil"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* -------------------- RANDEVU DETAY MODALI (3D PLAKA & KART DETAYI) -------------------- */}
          {selectedAppointment && (
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'rgba(4, 6, 9, 0.85)',
                backdropFilter: 'blur(12px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
              }}
              onClick={() => setSelectedAppointment(null)}
            >
              <div 
                className="glass-panel"
                style={{
                  width: '100%',
                  maxWidth: '420px',
                  padding: '24px',
                  borderRadius: '12px',
                  border: '1.5px solid rgba(0, 229, 255, 0.25)',
                  background: '#0d111a',
                  animation: 'fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                
                {/* 1. GERÇEKÇİ TÜRK PLAKASI GÖRSELİ (Kullanıcının İstediği Altyapı) */}
                <div style={{
                  background: '#fff',
                  border: '3px solid #000',
                  borderRadius: '6px',
                  height: '56px',
                  width: '100%',
                  maxWidth: '320px',
                  margin: '0 auto 20px auto',
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative',
                  boxShadow: '0 10px 30px rgba(0,229,255,0.2), inset 0 1px 3px rgba(255,255,255,0.8)',
                  overflow: 'hidden'
                }}>
                  {/* Mavi TR Şeridi */}
                  <div style={{
                    background: '#003399',
                    width: '28px',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    color: '#fff',
                    fontSize: '8px',
                    fontWeight: 'bold',
                    fontFamily: 'sans-serif'
                  }}>
                    <span style={{ fontSize: '11px', lineHeight: 1 }}>🇪🇺</span>
                    <span>TR</span>
                  </div>
                  {/* Plaka Numarası */}
                  <div style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: '26px',
                    color: '#000',
                    letterSpacing: '2.5px',
                    fontWeight: '900',
                    textTransform: 'uppercase',
                    fontFamily: '"Outfit", sans-serif'
                  }}>
                    {selectedAppointment.plate}
                  </div>
                </div>

                {/* 2. 3D FLIPPING RANDVUE KART DETAYI */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className={`flip-card ${isFlipped ? 'flipped' : ''}`}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="flip-card-inner">
                    {/* Ön Yüz (Randevu Detayları) */}
                    <div 
                      className="flip-card-front"
                      style={{
                        background: 'linear-gradient(135deg, #111827 0%, #1e1b4b 50%, #030712 100%)',
                        border: '1.5px solid rgba(0, 229, 255, 0.35)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="card-chip" style={{ background: 'linear-gradient(135deg, #00e5ff 0%, #0084ff 100%)' }}></div>
                        <span style={{ fontSize: '10px', fontWeight: '900', color: 'var(--primary)', letterSpacing: '1px' }}>BORA AUTO MEMBER</span>
                      </div>
                      
                      <div style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '1.5px', color: '#fff', textAlign: 'center', textShadow: '0 0 10px rgba(0,229,255,0.4)', margin: '8px 0' }}>
                        {selectedAppointment.plate}
                      </div>

                      <div className="card-info-row" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.2fr', gap: '4px' }}>
                        <div>
                          <div className="card-label">MÜŞTERİ</div>
                          <div className="card-val" style={{ color: '#fff', fontSize: '9.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedAppointment.customer_name}</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div className="card-label">RANDEVU NO</div>
                          <div className="card-val" style={{ color: 'var(--secondary)', fontSize: '9.5px', fontWeight: 'bold' }}>{selectedAppointment.appointment_code}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="card-label">RANDEVU ZAMANI</div>
                          <div className="card-val" style={{ color: 'var(--primary)', fontSize: '9.5px' }}>{selectedAppointment.appointment_time} | {selectedAppointment.appointment_date.split(' ')[0] + ' ' + selectedAppointment.appointment_date.split(' ')[1]}</div>
                        </div>
                      </div>
                    </div>

                    {/* Arka Yüz (İletişim ve Detay) */}
                    <div 
                      className="flip-card-back"
                      style={{
                        background: 'linear-gradient(135deg, #030712 0%, #111827 100%)',
                        border: '1.5px solid rgba(57, 255, 20, 0.25)'
                      }}
                    >
                      <div className="card-black-line" style={{ background: 'rgba(255,255,255,0.05)' }}></div>
                      <div style={{ marginTop: '14px' }}>
                        <div className="card-label" style={{ color: 'var(--secondary)' }}>MÜŞTERİ HİZMETLERİ</div>
                        <div style={{ fontSize: '11px', color: '#fff', marginTop: '2px', fontWeight: 'bold' }}>
                          📞 Telefon: {selectedAppointment.customer_phone}
                        </div>
                        <div style={{ fontSize: '9.5px', color: 'var(--text-muted)', lineHeight: '1.4', marginTop: '4px' }}>
                          Konum: Yeditepe Mah. 85254. Sk No: 13 Şahinbey
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        <span style={{ fontSize: '8px', color: 'var(--text-muted)' }}>Kartı çevirmek için dokunun</span>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--secondary)' }}>{selectedAppointment.status.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detay Bilgileri */}
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>İşlemler:</span>
                    <span style={{ fontWeight: 'bold', textAlign: 'right' }}>{selectedAppointment.services ? selectedAppointment.services.join(', ') : 'Belirtilmedi'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Toplam Fiyat:</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--secondary)' }}>{selectedAppointment.total_price} TL</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Randevu Durumu:</span>
                    <span style={{ 
                      fontWeight: 'bold', 
                      color: selectedAppointment.status === 'Tamamlandı' 
                        ? 'var(--secondary)' 
                        : selectedAppointment.status === 'İptal' 
                          ? '#ff4444' 
                          : 'var(--primary)' 
                    }}>{selectedAppointment.status}</span>
                  </div>
                </div>

                {/* Modaldaki Aksiyon Butonları */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                  {selectedAppointment.status === 'Bekliyor' && (
                    <>
                      <button
                        onClick={(e) => updateStatus(e, selectedAppointment.id, 'Tamamlandı')}
                        className="btn-primary scale-active"
                        style={{ flex: 1, padding: '10px 0', fontSize: '12.5px', background: 'linear-gradient(135deg, var(--secondary) 0%, #2bb80c 100%)', color: '#000', boxShadow: 'none' }}
                      >
                        Tamamla
                      </button>
                      <button
                        onClick={(e) => updateStatus(e, selectedAppointment.id, 'İptal')}
                        className="btn-secondary scale-active"
                        style={{ flex: 1, padding: '10px 0', fontSize: '12.5px', color: '#ff4444', borderColor: 'rgba(255,68,68,0.2)' }}
                      >
                        İptal Et
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setSelectedAppointment(null)}
                    className="btn-secondary scale-active"
                    style={{ flex: 1, padding: '10px 0', fontSize: '12.5px' }}
                  >
                    Kapat
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
