import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { 
  Search, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Phone, 
  MessageCircle, 
  Clock, 
  RefreshCw, 
  User, 
  ListFilter, 
  ChevronLeft, 
  Ticket,
  AlertCircle
} from 'lucide-react';

export default function App() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCode, setSearchCode] = useState('');
  const [viewMode, setViewMode] = useState('search'); // 'search' veya 'history'
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Arama ve filtreleme state'leri (Geçmiş listesi için)
  const [listSearchQuery, setListSearchQuery] = useState('');
  const [listStatusFilter, setListStatusFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Supabase'den tüm randevuları çek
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

  // Randevu Sorgulama Fonksiyonu (Giriş Ekranında Kod ile arama)
  const handleCodeSearch = (e) => {
    e.preventDefault();
    setSearchError('');
    
    if (searchCode.trim().length !== 8) {
      setSearchError('Lütfen 8 haneli randevu numarasını girin!');
      return;
    }

    // Kod ile eşleşen randevuyu bul
    const found = appointments.find(
      app => app.appointment_code.toUpperCase().replace(/\s/g, '') === searchCode.toUpperCase().trim()
    );

    if (found) {
      setSelectedAppointment(found);
      setIsFlipped(false);
      setSearchCode('');
    } else {
      setSearchError('Bu randevu numarasına ait kayıt bulunamadı!');
    }
  };

  // Durum güncelleme (Bekliyor, Tamamlandı, İptal)
  const updateStatus = async (e, id, newStatus) => {
    if (e) e.stopPropagation();
    
    if (!supabase) {
      const updated = appointments.map(app => app.id === id ? { ...app, status: newStatus } : app);
      setAppointments(updated);
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment({ ...selectedAppointment, status: newStatus });
      }
      return;
    }

    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      const updated = appointments.map(app => app.id === id ? { ...app, status: newStatus } : app);
      setAppointments(updated);
      
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment({ ...selectedAppointment, status: newStatus });
      }
    } catch (err) {
      console.error('Durum güncellenirken hata:', err);
    }
  };

  // Randevuyu kalıcı olarak silme
  const deleteAppointment = async (e, id) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Bu randevuyu kalıcı olarak silmek istiyor musunuz?')) return;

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

  // WhatsApp Hatırlatması
  const sendReminder = (e, app) => {
    if (e) e.stopPropagation();
    const message = `Merhaba ${app.customer_name},\nBora Auto Detailing dükkanımızda ${app.appointment_date} günü saat ${app.appointment_time} için planlanmış olan randevunuzu (Randevu No: ${app.appointment_code}) hatırlatmak isteriz. Görüşmek üzere!`;
    const encoded = encodeURIComponent(message);
    const cleanPhone = '90' + app.customer_phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  };

  // Demo Veri Seti (Supabase bağlanmadığında)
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

  // Geçmiş listesi filtreleme mantığı
  const filteredAppointments = appointments.filter(app => {
    const matchesSearch = 
      app.plate.toLowerCase().includes(listSearchQuery.toLowerCase()) ||
      app.customer_name.toLowerCase().includes(listSearchQuery.toLowerCase()) ||
      app.appointment_code.toLowerCase().includes(listSearchQuery.toLowerCase());
      
    const matchesStatus = listStatusFilter === 'all' || app.status === listStatusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mobile-wrapper animate-fade-in" style={{ position: 'relative' }}>
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>
      <div className="bg-blob blob-3"></div>

      {/* Üst Logo Bar */}
      <div 
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          background: 'rgba(8, 10, 15, 0.6)',
          backdropFilter: 'blur(16px)',
          position: 'sticky',
          top: 0,
          zIndex: 90
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div 
            className="pulse-glow"
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary)',
              boxShadow: '0 0 10px var(--primary)'
            }}
          />
          <span 
            style={{ 
              fontWeight: 900, 
              fontSize: '15px', 
              letterSpacing: '0.8px',
              background: 'linear-gradient(90deg, #fff 10%, var(--primary) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            BORA AUTO YÖNETİM
          </span>
        </div>
        
        <button 
          onClick={fetchAppointments} 
          className="scale-active"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--text-muted)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <RefreshCw size={11} /> Yenile
        </button>
      </div>

      {/* -------------------- VIEW MODE 1: SEARCH ENTRY -------------------- */}
      {viewMode === 'search' && (
        <div className="tab-content" style={{ padding: '24px 20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'rgba(0, 229, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', color: 'var(--primary)' }}>
              <Ticket size={20} className="pulse-glow" />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Randevu Sorgula</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '12.5px', marginTop: '4px' }}>
              8 haneli randevu numarasını girerek detayları anında görüntüleyin.
            </p>
          </div>

          {/* Sorgulama Formu */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
            <form onSubmit={handleCodeSearch} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text"
                  placeholder="Randevu Kodu (Örn: A392KD81)"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  style={{
                    width: '100%',
                    padding: '14px 14px 14px 40px',
                    borderRadius: '8px',
                    border: '1.5px solid rgba(255,255,255,0.1)',
                    background: 'rgba(0,0,0,0.4)',
                    color: '#fff',
                    fontSize: '14.5px',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    outline: 'none',
                    textAlign: 'center',
                    transition: 'var(--transition-smooth)'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>

              {searchError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ff4444', fontSize: '11px', justifyContent: 'center' }}>
                  <AlertCircle size={14} />
                  <span>{searchError}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-primary shimmer-btn scale-active"
                style={{ width: '100%', padding: '14px', borderRadius: '8px' }}
              >
                Kodu Sorgula
              </button>
            </form>
          </div>

          {/* İŞLEMLER / GEÇMİŞ LİSTESİ BUTONU */}
          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <button
              onClick={() => setViewMode('history')}
              className="btn-secondary scale-active"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: 'rgba(255,255,255,0.02)',
                borderColor: 'rgba(0, 229, 255, 0.2)'
              }}
            >
              <ListFilter size={16} style={{ color: 'var(--primary)' }} />
              Tüm İşlemler & Geçmiş Randevular
            </button>
          </div>

        </div>
      )}

      {/* -------------------- VIEW MODE 2: HISTORY LIST -------------------- */}
      {viewMode === 'history' && (
        <div className="tab-content" style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          
          {/* Geri Dön Barı */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setViewMode('search')}
              className="scale-active"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--text-main)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <span style={{ fontSize: '15px', fontWeight: '800' }}>Tüm İşlemler</span>
          </div>

          {/* Filtre HUD */}
          <div className="glass-panel" style={{ padding: '12px', borderRadius: '10px', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Plaka, Müşteri veya Kod Ara..."
                value={listSearchQuery}
                onChange={(e) => setListSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 10px 10px 32px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(0,0,0,0.25)',
                  color: '#fff',
                  fontSize: '12px',
                  outline: 'none'
                }}
              />
              <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
              {[
                { id: 'all', label: 'Tümü' },
                { id: 'Bekliyor', label: 'Bekleyen' },
                { id: 'Tamamlandı', label: 'Biten' },
                { id: 'İptal', label: 'İptal' }
              ].map(btn => (
                <button
                  key={btn.id}
                  onClick={() => setListStatusFilter(btn.id)}
                  style={{
                    padding: '6px 0',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    border: listStatusFilter === btn.id ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.06)',
                    background: listStatusFilter === btn.id ? 'rgba(0,229,255,0.1)' : 'rgba(0,0,0,0.15)',
                    color: listStatusFilter === btn.id ? '#fff' : 'var(--text-muted)'
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Liste */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Randevular çekiliyor...</div>
          ) : filteredAppointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Randevu kaydı bulunamadı.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredAppointments.map(app => (
                <div
                  key={app.id}
                  onClick={() => {
                    setSelectedAppointment(app);
                    setIsFlipped(false);
                  }}
                  className="glass-panel scale-active animate-fade-in"
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    borderLeft: app.status === 'Tamamlandı' 
                      ? '3.5px solid var(--secondary)' 
                      : app.status === 'İptal' 
                        ? '3.5px solid #ff4444' 
                        : '3.5px solid var(--primary)',
                    background: 'rgba(12, 16, 26, 0.7)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{
                      background: '#fff',
                      border: '1px solid #000',
                      color: '#000',
                      padding: '1px 6px',
                      borderRadius: '3px',
                      fontSize: '11px',
                      fontWeight: '950',
                      fontFamily: '"Outfit", sans-serif'
                    }}>
                      {app.plate}
                    </span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      Kod: <strong style={{ color: 'var(--primary)' }}>{app.appointment_code}</strong>
                    </span>
                  </div>

                  <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#fff' }}>
                    {app.customer_name}
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    📅 {app.appointment_date.split(' ')[0] + ' ' + app.appointment_date.split(' ')[1]} | {app.appointment_time}
                  </div>

                  {/* Alt Kısım */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--secondary)' }}>{app.total_price} TL</span>
                    
                    <div style={{ display: 'flex', gap: '4px' }} onClick={e => e.stopPropagation()}>
                      <a href={`tel:${app.customer_phone}`} className="scale-active" style={{ background: 'rgba(0, 229, 255, 0.08)', color: 'var(--primary)', padding: '5px', borderRadius: '4px' }}>
                        <Phone size={12} />
                      </a>
                      <button onClick={e => sendReminder(e, app)} className="scale-active" style={{ background: 'rgba(57, 255, 20, 0.08)', color: 'var(--secondary)', padding: '5px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                        <MessageCircle size={12} />
                      </button>
                      {app.status === 'Bekliyor' && (
                        <>
                          <button onClick={e => updateStatus(e, app.id, 'Tamamlandı')} className="scale-active" style={{ background: 'rgba(57, 255, 20, 0.12)', color: 'var(--secondary)', padding: '5px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                            <CheckCircle2 size={12} />
                          </button>
                          <button onClick={e => updateStatus(e, app.id, 'İptal')} className="scale-active" style={{ background: 'rgba(255, 68, 68, 0.12)', color: '#ff4444', padding: '5px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                            <XCircle size={12} />
                          </button>
                        </>
                      )}
                      <button onClick={e => deleteAppointment(e, app.id)} className="scale-active" style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', padding: '5px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* -------------------- RANDEVU DETAY MODALI (3D PLAKA & 3D KART) -------------------- */}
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
              maxWidth: '380px',
              padding: '24px',
              borderRadius: '12px',
              border: '1.5px solid rgba(0, 229, 255, 0.25)',
              background: '#0d111a',
              animation: 'fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* 1. GERÇEKÇİ TÜRK PLAKASI GÖRSELİ */}
            <div style={{
              background: '#fff',
              border: '2.5px solid #000',
              borderRadius: '5px',
              height: '52px',
              width: '100%',
              maxWidth: '290px',
              margin: '0 auto 16px auto',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              boxShadow: '0 8px 25px rgba(0,229,255,0.25)',
              overflow: 'hidden'
            }}>
              {/* Mavi TR Şeridi */}
              <div style={{
                background: '#003399',
                width: '24px',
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
                <span style={{ fontSize: '10px', lineHeight: 1 }}>🇪🇺</span>
                <span>TR</span>
              </div>
              {/* Plaka Numarası */}
              <div style={{
                flex: 1,
                textAlign: 'center',
                fontSize: '24px',
                color: '#000',
                letterSpacing: '2px',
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

                {/* Arka Yüz */}
                <div 
                  className="flip-card-back"
                  style={{
                    background: 'linear-gradient(135deg, #030712 0%, #111827 100%)',
                    border: '1.5px solid rgba(57, 255, 20, 0.25)'
                  }}
                >
                  <div className="card-black-line" style={{ background: 'rgba(255,255,255,0.05)' }}></div>
                  <div style={{ marginTop: '14px' }}>
                    <div className="card-label" style={{ color: 'var(--secondary)' }}>MÜŞTERİ BİLGİLERİ</div>
                    <div style={{ fontSize: '10.5px', color: '#fff', marginTop: '2px', fontWeight: 'bold' }}>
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
                <span style={{ color: 'var(--text-muted)' }}>Durum:</span>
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

            {/* Aksiyon Butonları */}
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
                    İptal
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
  );
}
