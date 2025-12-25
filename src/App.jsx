import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { Heart, Activity, Moon, Footprints, Droplets, Zap, TrendingUp, TrendingDown, Plus, ChevronRight, Settings, Bell, Calendar, Target, Scale, User, AlertTriangle, Clock, Stethoscope, Eye, Bone, Brain, ShieldCheck, X, Download, Upload } from 'lucide-react';
import { format, differenceInYears, addMonths, isBefore, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

// 年齢別の推奨検査スケジュール
const getRecommendedCheckups = (age, gender) => {
  const checkups = [
    { id: 'general', name: '一般健康診断', icon: Stethoscope, interval: 12, startAge: 20, color: 'from-blue-500 to-blue-600' },
    { id: 'dental', name: '歯科検診', icon: Bone, interval: 6, startAge: 18, color: 'from-cyan-500 to-cyan-600' },
    { id: 'eye', name: '眼科検診', icon: Eye, interval: 24, startAge: 40, color: 'from-violet-500 to-violet-600' },
    { id: 'cancer', name: 'がん検診', icon: ShieldCheck, interval: 12, startAge: 40, color: 'from-rose-500 to-rose-600' },
    { id: 'brain', name: '脳ドック', icon: Brain, interval: 36, startAge: 50, color: 'from-pink-500 to-pink-600' },
    { id: 'bone', name: '骨密度検査', icon: Bone, interval: 24, startAge: gender === 'female' ? 45 : 50, color: 'from-amber-500 to-amber-600' },
    { id: 'colonoscopy', name: '大腸内視鏡検査', icon: Stethoscope, interval: 36, startAge: 40, color: 'from-emerald-500 to-emerald-600' },
    { id: 'gastroscopy', name: '胃カメラ検査', icon: Stethoscope, interval: 24, startAge: 35, color: 'from-teal-500 to-teal-600' },
  ];
  return checkups.filter(c => age >= c.startAge);
};

const defaultBloodTestData = {
  glucose: { value: null, unit: 'mg/dL', range: '70-100', status: 'unknown', trend: 'stable' },
  hba1c: { value: null, unit: '%', range: '4.6-6.2', status: 'unknown', trend: 'stable' },
  cholesterolTotal: { value: null, unit: 'mg/dL', range: '< 200', status: 'unknown', trend: 'stable' },
  cholesterolLDL: { value: null, unit: 'mg/dL', range: '< 140', status: 'unknown', trend: 'stable' },
  cholesterolHDL: { value: null, unit: 'mg/dL', range: '> 40', status: 'unknown', trend: 'stable' },
  triglycerides: { value: null, unit: 'mg/dL', range: '< 150', status: 'unknown', trend: 'stable' },
  ast: { value: null, unit: 'U/L', range: '10-40', status: 'unknown', trend: 'stable' },
  alt: { value: null, unit: 'U/L', range: '5-45', status: 'unknown', trend: 'stable' },
  gammaGtp: { value: null, unit: 'U/L', range: '< 50', status: 'unknown', trend: 'stable' },
  creatinine: { value: null, unit: 'mg/dL', range: '0.6-1.2', status: 'unknown', trend: 'stable' },
  uricAcid: { value: null, unit: 'mg/dL', range: '3.0-7.0', status: 'unknown', trend: 'stable' },
  hemoglobin: { value: null, unit: 'g/dL', range: '13.5-17.5', status: 'unknown', trend: 'stable' },
};

const weeklyHealthData = [
  { day: '月', steps: 8420, heartRate: 68, sleep: 7.2, calories: 2100 },
  { day: '火', steps: 12350, heartRate: 72, sleep: 6.8, calories: 2350 },
  { day: '水', steps: 6890, heartRate: 65, sleep: 7.5, calories: 1950 },
  { day: '木', steps: 9540, heartRate: 70, sleep: 7.0, calories: 2200 },
  { day: '金', steps: 11200, heartRate: 74, sleep: 6.5, calories: 2400 },
  { day: '土', steps: 15680, heartRate: 78, sleep: 8.0, calories: 2650 },
  { day: '日', steps: 7230, heartRate: 64, sleep: 8.2, calories: 1850 },
];

const defaultUserProfile = {
  name: '',
  birthDate: '',
  gender: 'male',
  height: null,
  weight: null,
  targetWeight: null,
};

export default function PersonalHealthcareApp() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCheckupModal, setShowCheckupModal] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const fileInputRef = useRef(null);

  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('userProfile');
    return saved ? JSON.parse(saved) : defaultUserProfile;
  });

  const [bloodTestData] = useState(() => {
    const saved = localStorage.getItem('bloodTestData');
    return saved ? JSON.parse(saved) : defaultBloodTestData;
  });

  const [checkupRecords, setCheckupRecords] = useState(() => {
    const saved = localStorage.getItem('checkupRecords');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('checkupRecords', JSON.stringify(checkupRecords));
  }, [checkupRecords]);

  // データエクスポート機能
  const exportData = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      userProfile,
      bloodTestData,
      checkupRecords,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthcare-data-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowDataModal(false);
  };

  // データインポート機能（アプリ形式・iOSショートカット形式両対応）
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // iOSヘルスケアショートカット形式の場合
        if (data.healthData) {
          const healthData = data.healthData;
          const updatedProfile = { ...userProfile };

          if (healthData.weight) updatedProfile.weight = parseFloat(healthData.weight);
          if (healthData.height) updatedProfile.height = parseFloat(healthData.height);
          if (healthData.birthDate) updatedProfile.birthDate = healthData.birthDate;

          setUserProfile(updatedProfile);
          localStorage.setItem('userProfile', JSON.stringify(updatedProfile));

          // 血液検査データがある場合
          if (healthData.bloodTest) {
            const currentBloodData = JSON.parse(localStorage.getItem('bloodTestData') || '{}');
            const updatedBloodData = { ...currentBloodData };

            Object.entries(healthData.bloodTest).forEach(([key, value]) => {
              if (updatedBloodData[key]) {
                updatedBloodData[key] = { ...updatedBloodData[key], value: parseFloat(value), status: 'normal' };
              }
            });

            localStorage.setItem('bloodTestData', JSON.stringify(updatedBloodData));
          }

          alert('iOSヘルスケアデータをインポートしました。');
          window.location.reload();
          return;
        }

        // アプリのエクスポート形式の場合
        if (data.userProfile) {
          setUserProfile(data.userProfile);
          localStorage.setItem('userProfile', JSON.stringify(data.userProfile));
        }
        if (data.bloodTestData) {
          localStorage.setItem('bloodTestData', JSON.stringify(data.bloodTestData));
        }
        if (data.checkupRecords) {
          setCheckupRecords(data.checkupRecords);
          localStorage.setItem('checkupRecords', JSON.stringify(data.checkupRecords));
        }
        alert('データをインポートしました。');
        window.location.reload();
      } catch (error) {
        alert('ファイルの読み込みに失敗しました。正しいJSONファイルを選択してください。');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const calculateAge = () => {
    if (!userProfile.birthDate) return null;
    return differenceInYears(new Date(), parseISO(userProfile.birthDate));
  };

  const age = calculateAge();
  const recommendedCheckups = age ? getRecommendedCheckups(age, userProfile.gender) : [];

  const getNextCheckupDate = (checkupId, intervalMonths) => {
    const lastDate = checkupRecords[checkupId];
    if (!lastDate) return null;
    return addMonths(parseISO(lastDate), intervalMonths);
  };

  const getCheckupStatus = (checkupId, intervalMonths) => {
    const lastDate = checkupRecords[checkupId];
    if (!lastDate) return 'never';
    const nextDate = addMonths(parseISO(lastDate), intervalMonths);
    const now = new Date();
    const warningDate = addMonths(parseISO(lastDate), intervalMonths - 2);
    if (isBefore(nextDate, now)) return 'overdue';
    if (isBefore(warningDate, now)) return 'upcoming';
    return 'ok';
  };

  const calculateHealthScore = () => {
    let score = 70;
    Object.values(bloodTestData).forEach(item => {
      if (item.value !== null) {
        if (item.status === 'normal') score += 2;
        else if (item.status === 'warning') score -= 3;
        else if (item.status === 'danger') score -= 5;
      }
    });
    recommendedCheckups.forEach(checkup => {
      const status = getCheckupStatus(checkup.id, checkup.interval);
      if (status === 'ok') score += 2;
      else if (status === 'upcoming') score += 1;
      else if (status === 'overdue') score -= 3;
      else if (status === 'never') score -= 1;
    });
    return Math.max(0, Math.min(100, score));
  };

  const healthScore = calculateHealthScore();

  const calculateBMI = () => {
    if (!userProfile.height || !userProfile.weight) return null;
    const heightM = userProfile.height / 100;
    return (userProfile.weight / (heightM * heightM)).toFixed(1);
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      normal: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      danger: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      unknown: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    };
    const labels = { normal: '正常', warning: '要注意', danger: '要改善', unknown: '未入力' };
    return (
      <span style={{ padding: '2px 8px', fontSize: '12px', borderRadius: '9999px' }} className={`font-medium border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const CheckupStatusBadge = ({ status }) => {
    const styles = {
      ok: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      upcoming: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      overdue: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      never: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    };
    const labels = { ok: '受診済み', upcoming: 'まもなく', overdue: '要受診', never: '未受診' };
    return (
      <span style={{ padding: '2px 8px', fontSize: '12px', borderRadius: '9999px' }} className={`font-medium border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const TrendIcon = ({ trend }) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-rose-400" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-emerald-400" />;
    return <div className="w-4 h-4 flex items-center justify-center text-slate-500">―</div>;
  };

  // インラインスタイルで確実にpaddingを適用
  const MetricCard = ({ icon: Icon, label, value, unit, color, subtext }) => (
    <div
      style={{ padding: '20px', borderRadius: '16px' }}
      className="group relative bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent" style={{ borderRadius: '16px' }} />
      <div className="relative">
        <div style={{ width: '40px', height: '40px', borderRadius: '12px', marginBottom: '12px' }} className={`bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <p style={{ marginBottom: '4px' }} className="text-slate-400 text-sm font-medium">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white tracking-tight">{value || '--'}</span>
          <span className="text-slate-500 text-sm">{unit}</span>
        </div>
        {subtext && <p style={{ marginTop: '4px' }} className="text-slate-500 text-xs">{subtext}</p>}
      </div>
    </div>
  );

  const BloodTestRow = ({ name, data }) => (
    <div style={{ padding: '12px 16px', borderRadius: '12px' }} className="group flex items-center justify-between hover:bg-slate-700/30 transition-colors duration-200">
      <div className="flex items-center gap-3">
        <div style={{ width: '8px', height: '8px', borderRadius: '50%' }} className="bg-gradient-to-r from-cyan-400 to-blue-500" />
        <span className="text-slate-300 font-medium">{name}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-slate-500 text-sm">{data.range}</span>
        <div className="flex items-center gap-2 min-w-[100px] justify-end">
          <span className="text-white font-semibold">{data.value ?? '--'}</span>
          <span className="text-slate-500 text-sm">{data.unit}</span>
        </div>
        <TrendIcon trend={data.trend} />
        <StatusBadge status={data.status} />
      </div>
    </div>
  );

  const ProfileModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowProfileModal(false)}>
      <div style={{ padding: '32px', borderRadius: '24px' }} className="bg-slate-900 w-full max-w-lg border border-slate-700/50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">プロファイル設定</h2>
          <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">お名前</label>
            <input
              type="text"
              value={userProfile.name}
              onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
              style={{ padding: '12px 16px', borderRadius: '12px' }}
              className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
              placeholder="田中太郎"
            />
          </div>
          <div>
            <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">生年月日</label>
            <input
              type="date"
              value={userProfile.birthDate}
              onChange={(e) => setUserProfile({ ...userProfile, birthDate: e.target.value })}
              style={{ padding: '12px 16px', borderRadius: '12px' }}
              className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">性別</label>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={() => setUserProfile({ ...userProfile, gender: 'male' })}
                style={{ padding: '12px', borderRadius: '12px', flex: 1 }}
                className={`font-medium transition-all ${userProfile.gender === 'male' ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}
              >
                男性
              </button>
              <button
                onClick={() => setUserProfile({ ...userProfile, gender: 'female' })}
                style={{ padding: '12px', borderRadius: '12px', flex: 1 }}
                className={`font-medium transition-all ${userProfile.gender === 'female' ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}
              >
                女性
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">身長 (cm)</label>
              <input
                type="text"
                inputMode="decimal"
                value={userProfile.height ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^\d*\.?\d*$/.test(val)) {
                    setUserProfile({ ...userProfile, height: val === '' ? null : val });
                  }
                }}
                onBlur={(e) => {
                  const num = parseFloat(e.target.value);
                  setUserProfile({ ...userProfile, height: isNaN(num) ? null : num });
                }}
                style={{ padding: '12px 16px', borderRadius: '12px' }}
                className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                placeholder="170"
              />
            </div>
            <div>
              <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">体重 (kg)</label>
              <input
                type="text"
                inputMode="decimal"
                value={userProfile.weight ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^\d*\.?\d*$/.test(val)) {
                    setUserProfile({ ...userProfile, weight: val === '' ? null : val });
                  }
                }}
                onBlur={(e) => {
                  const num = parseFloat(e.target.value);
                  setUserProfile({ ...userProfile, weight: isNaN(num) ? null : num });
                }}
                style={{ padding: '12px 16px', borderRadius: '12px' }}
                className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                placeholder="65.0"
              />
            </div>
          </div>
          <div>
            <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">目標体重 (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              value={userProfile.targetWeight ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '' || /^\d*\.?\d*$/.test(val)) {
                  setUserProfile({ ...userProfile, targetWeight: val === '' ? null : val });
                }
              }}
              onBlur={(e) => {
                const num = parseFloat(e.target.value);
                setUserProfile({ ...userProfile, targetWeight: isNaN(num) ? null : num });
              }}
              style={{ padding: '12px 16px', borderRadius: '12px' }}
              className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
              placeholder="60.0"
            />
          </div>
        </div>
        <button
          onClick={() => setShowProfileModal(false)}
          style={{ marginTop: '24px', padding: '12px', borderRadius: '12px' }}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 font-medium text-white hover:opacity-90 transition-all"
        >
          保存
        </button>
      </div>
    </div>
  );

  const CheckupRecordModal = () => {
    const [selectedCheckup, setSelectedCheckup] = useState('');
    const [checkupDate, setCheckupDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const handleSave = () => {
      if (selectedCheckup && checkupDate) {
        setCheckupRecords({ ...checkupRecords, [selectedCheckup]: checkupDate });
        setShowCheckupModal(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowCheckupModal(false)}>
        <div style={{ padding: '32px', borderRadius: '24px' }} className="bg-slate-900 w-full max-w-lg border border-slate-700/50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">検査記録を追加</h2>
            <button onClick={() => setShowCheckupModal(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">検査種別</label>
              <select
                value={selectedCheckup}
                onChange={(e) => setSelectedCheckup(e.target.value)}
                style={{ padding: '12px 16px', borderRadius: '12px' }}
                className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="">選択してください</option>
                {recommendedCheckups.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ marginBottom: '8px', display: 'block' }} className="text-slate-400 text-sm">受診日</label>
              <input
                type="date"
                value={checkupDate}
                onChange={(e) => setCheckupDate(e.target.value)}
                style={{ padding: '12px 16px', borderRadius: '12px' }}
                className="w-full bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
          <button
            onClick={handleSave}
            style={{ marginTop: '24px', padding: '12px', borderRadius: '12px' }}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 font-medium text-white hover:opacity-90 transition-all"
          >
            保存
          </button>
        </div>
      </div>
    );
  };

  const overdueCount = recommendedCheckups.filter(c => getCheckupStatus(c.id, c.interval) === 'overdue').length;
  const upcomingCount = recommendedCheckups.filter(c => getCheckupStatus(c.id, c.interval) === 'upcoming').length;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* 背景グラデーション */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-cyan-500/8 via-blue-500/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-emerald-500/8 via-teal-500/5 to-transparent blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-violet-500/5 to-transparent blur-3xl" />
      </div>

      {/* サイドバー */}
      <aside className="fixed left-0 top-0 h-full w-20 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/50 flex flex-col items-center z-50" style={{ padding: '24px 0' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '16px', marginBottom: '32px' }} className="bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Heart className="w-6 h-6 text-white" />
        </div>
        <nav className="flex-1 flex flex-col gap-2">
          {[
            { icon: Activity, id: 'overview', label: '概要' },
            { icon: Calendar, id: 'checkups', label: '検査スケジュール' },
            { icon: Droplets, id: 'blood', label: '血液検査' },
            { icon: Footprints, id: 'activity', label: 'アクティビティ' },
            { icon: Moon, id: 'sleep', label: '睡眠' },
          ].map(({ icon: Icon, id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{ width: '48px', height: '48px', borderRadius: '12px' }}
              className={`flex items-center justify-center transition-all duration-300 group relative ${activeTab === id
                ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400 shadow-lg shadow-cyan-500/10'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
            >
              <Icon className="w-5 h-5" />
              {id === 'checkups' && overdueCount > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '20px', height: '20px', borderRadius: '50%', fontSize: '12px' }} className="bg-rose-500 flex items-center justify-center">
                  {overdueCount}
                </span>
              )}
              <span style={{ position: 'absolute', left: '64px', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', whiteSpace: 'nowrap' }} className="bg-slate-800 text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {label}
              </span>
            </button>
          ))}
        </nav>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setShowProfileModal(true)}
            style={{ width: '48px', height: '48px', borderRadius: '12px' }}
            className="flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-all"
          >
            <User className="w-5 h-5" />
          </button>
          <button style={{ width: '48px', height: '48px', borderRadius: '12px' }} className="flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-all relative">
            <Bell className="w-5 h-5" />
            {(overdueCount + upcomingCount) > 0 && (
              <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '20px', height: '20px', borderRadius: '50%', fontSize: '12px' }} className="bg-amber-500 flex items-center justify-center">
                {overdueCount + upcomingCount}
              </span>
            )}
          </button>
          <button style={{ width: '48px', height: '48px', borderRadius: '12px' }} className="flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 transition-all">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* メインコンテンツ */}
      <main style={{ marginLeft: '80px', padding: '32px' }} className="relative">
        {/* ヘッダー */}
        <header style={{ marginBottom: '32px' }} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              {userProfile.name ? `${userProfile.name}さんのヘルスケア` : 'パーソナルヘルスケア'}
            </h1>
            <p style={{ marginTop: '4px' }} className="text-slate-500">
              {age ? `${age}歳` : ''} {userProfile.birthDate && `（${format(parseISO(userProfile.birthDate), 'yyyy年M月d日', { locale: ja })}生まれ）`}
              {!userProfile.birthDate && <span className="text-amber-400">プロファイルを設定してください</span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setShowCheckupModal(true)}
              style={{ padding: '10px 20px', borderRadius: '12px' }}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 font-medium text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              検査記録を追加
            </button>
            <button
              onClick={() => setShowProfileModal(true)}
              style={{ padding: '10px 20px', borderRadius: '12px' }}
              className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/50 font-medium text-slate-300 hover:bg-slate-700/80 transition-all"
            >
              <User className="w-4 h-4" />
              プロファイル
            </button>
            <button
              onClick={() => setShowDataModal(true)}
              style={{ padding: '10px 20px', borderRadius: '12px' }}
              className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/50 font-medium text-slate-300 hover:bg-slate-700/80 transition-all"
            >
              <Download className="w-4 h-4" />
              データ管理
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <>
            {/* 健康スコア & 今日のサマリー */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px', marginBottom: '24px' }}>
              {/* 健康スコア */}
              <div style={{ gridColumn: 'span 4', padding: '24px', borderRadius: '24px' }} className="bg-slate-800/40 backdrop-blur-xl border border-slate-700/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5" />
                <div className="relative">
                  <div style={{ marginBottom: '16px' }} className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">健康スコア</h2>
                    <span style={{ padding: '4px 8px', borderRadius: '9999px', fontSize: '12px' }} className="text-slate-500 bg-slate-700/50">今月</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="relative w-48 h-48">
                      <ResponsiveContainer>
                        <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" data={[{ value: healthScore, fill: 'url(#scoreGradient)' }]} startAngle={90} endAngle={-270}>
                          <defs>
                            <linearGradient id="scoreGradient" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#22d3ee" />
                              <stop offset="100%" stopColor="#3b82f6" />
                            </linearGradient>
                          </defs>
                          <RadialBar background={{ fill: '#1e293b' }} dataKey="value" cornerRadius={10} />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-white">{healthScore}</span>
                        <span className="text-slate-400 text-sm">/ 100</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', textAlign: 'center' }}>
                    <div style={{ padding: '8px', borderRadius: '12px' }} className="bg-slate-700/30">
                      <p className={`font-semibold ${overdueCount === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {overdueCount === 0 ? '良好' : `${overdueCount}件`}
                      </p>
                      <p style={{ fontSize: '12px', marginTop: '2px' }} className="text-slate-500">要受診</p>
                    </div>
                    <div style={{ padding: '8px', borderRadius: '12px' }} className="bg-slate-700/30">
                      <p className="text-cyan-400 font-semibold">{recommendedCheckups.length}</p>
                      <p style={{ fontSize: '12px', marginTop: '2px' }} className="text-slate-500">推奨検査</p>
                    </div>
                    <div style={{ padding: '8px', borderRadius: '12px' }} className="bg-slate-700/30">
                      <p className="text-amber-400 font-semibold">{upcomingCount}</p>
                      <p style={{ fontSize: '12px', marginTop: '2px' }} className="text-slate-500">近日予定</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 今日のメトリクス */}
              <div style={{ gridColumn: 'span 8', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                <MetricCard icon={User} label="年齢" value={age} unit="歳" color="from-violet-500 to-violet-600" subtext={userProfile.birthDate ? format(parseISO(userProfile.birthDate), 'M月d日', { locale: ja }) + '生' : '未設定'} />
                <MetricCard icon={Scale} label="体重" value={userProfile.weight} unit="kg" color="from-emerald-500 to-emerald-600" subtext={userProfile.targetWeight ? `目標 ${userProfile.targetWeight}kg` : '目標未設定'} />
                <MetricCard icon={Target} label="BMI" value={calculateBMI()} unit="" color="from-blue-500 to-blue-600" subtext={calculateBMI() ? (calculateBMI() < 18.5 ? '低体重' : calculateBMI() < 25 ? '標準' : '過体重') : ''} />
                <MetricCard icon={AlertTriangle} label="要受診検査" value={overdueCount} unit="件" color={overdueCount > 0 ? "from-rose-500 to-rose-600" : "from-emerald-500 to-emerald-600"} subtext={overdueCount > 0 ? "確認が必要です" : "問題ありません"} />
                <MetricCard icon={Footprints} label="歩数" value="10,847" unit="歩" color="from-cyan-500 to-cyan-600" subtext="目標の108%達成" />
                <MetricCard icon={Heart} label="心拍数" value="68" unit="bpm" color="from-rose-500 to-rose-600" subtext="安静時平均" />
                <MetricCard icon={Moon} label="睡眠時間" value="7.2" unit="時間" color="from-indigo-500 to-indigo-600" subtext="深い睡眠 2.1h" />
                <MetricCard icon={Zap} label="消費カロリー" value="2,180" unit="kcal" color="from-amber-500 to-orange-500" subtext="基礎代謝込み" />
              </div>
            </div>

            {/* 検査スケジュール */}
            <div style={{ padding: '24px', borderRadius: '24px', marginBottom: '24px' }} className="bg-slate-800/40 backdrop-blur-xl border border-slate-700/50">
              <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">検査スケジュール</h2>
                  <p style={{ marginTop: '4px' }} className="text-slate-500 text-sm">年齢に基づく推奨検査 ({age}歳)</p>
                </div>
                <button onClick={() => setActiveTab('checkups')} className="flex items-center gap-2 text-cyan-400 text-sm hover:text-cyan-300 transition-colors">
                  すべて見る <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                {recommendedCheckups.slice(0, 4).map((checkup) => {
                  const Icon = checkup.icon;
                  const status = getCheckupStatus(checkup.id, checkup.interval);
                  const nextDate = getNextCheckupDate(checkup.id, checkup.interval);
                  const lastDate = checkupRecords[checkup.id];

                  return (
                    <div
                      key={checkup.id}
                      style={{ padding: '20px', borderRadius: '16px' }}
                      className={`border transition-all ${status === 'overdue' ? 'bg-rose-500/10 border-rose-500/30' :
                        status === 'upcoming' ? 'bg-amber-500/10 border-amber-500/30' :
                          status === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30' :
                            'bg-slate-700/30 border-slate-600/30'
                        }`}
                    >
                      <div style={{ marginBottom: '16px' }} className="flex items-center gap-4">
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px' }} className={`bg-gradient-to-br ${checkup.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-medium">{checkup.name}</h3>
                          <p style={{ fontSize: '12px', marginTop: '2px' }} className="text-slate-400">{checkup.interval}ヶ月ごと</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div style={{ fontSize: '12px' }} className="text-slate-400">
                          {lastDate ? `前回: ${format(parseISO(lastDate), 'yyyy/M/d', { locale: ja })}` : '記録なし'}
                        </div>
                        <CheckupStatusBadge status={status} />
                      </div>
                      {nextDate && status !== 'never' && (
                        <div style={{ marginTop: '12px', fontSize: '12px' }}>
                          <span className={status === 'overdue' ? 'text-rose-400' : status === 'upcoming' ? 'text-amber-400' : 'text-slate-400'}>
                            次回推奨: {format(nextDate, 'yyyy/M/d', { locale: ja })}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* グラフ */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
              <div style={{ gridColumn: 'span 8', padding: '24px', borderRadius: '24px' }} className="bg-slate-800/40 backdrop-blur-xl border border-slate-700/50">
                <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">週間アクティビティ</h2>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '14px' }}>
                    <div className="flex items-center gap-2">
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%' }} className="bg-gradient-to-r from-cyan-400 to-blue-500" />
                      <span className="text-slate-400">歩数</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%' }} className="bg-gradient-to-r from-rose-400 to-pink-500" />
                      <span className="text-slate-400">心拍数</span>
                    </div>
                  </div>
                </div>
                <div style={{ height: '256px' }}>
                  <ResponsiveContainer>
                    <AreaChart data={weeklyHealthData}>
                      <defs>
                        <linearGradient id="stepsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="day" stroke="#64748b" axisLine={false} tickLine={false} />
                      <YAxis yAxisId="left" stroke="#64748b" axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" stroke="#64748b" axisLine={false} tickLine={false} domain={[50, 90]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: '1px solid #334155',
                          borderRadius: '12px',
                          boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        }}
                        labelStyle={{ color: '#94a3b8' }}
                      />
                      <Area yAxisId="left" type="monotone" dataKey="steps" stroke="#22d3ee" strokeWidth={2} fill="url(#stepsGradient)" />
                      <Line yAxisId="right" type="monotone" dataKey="heartRate" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {overdueCount > 0 && (
                  <div style={{ padding: '24px', borderRadius: '24px' }} className="bg-gradient-to-br from-rose-500/10 via-slate-800/40 to-slate-800/40 backdrop-blur-xl border border-rose-500/20">
                    <div className="flex items-start gap-4">
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0 }} className="bg-rose-500/20 flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-rose-400" />
                      </div>
                      <div>
                        <h3 style={{ marginBottom: '8px' }} className="text-white font-semibold">要受診の検査</h3>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }} className="text-slate-300">
                          {recommendedCheckups.filter(c => getCheckupStatus(c.id, c.interval) === 'overdue').map(c => (
                            <li key={c.id} className="flex items-center gap-2">
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-rose-400" />
                              {c.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {upcomingCount > 0 && (
                  <div style={{ padding: '24px', borderRadius: '24px' }} className="bg-gradient-to-br from-amber-500/10 via-slate-800/40 to-slate-800/40 backdrop-blur-xl border border-amber-500/20">
                    <div className="flex items-start gap-4">
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0 }} className="bg-amber-500/20 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 style={{ marginBottom: '8px' }} className="text-white font-semibold">まもなく受診時期</h3>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }} className="text-slate-300">
                          {recommendedCheckups.filter(c => getCheckupStatus(c.id, c.interval) === 'upcoming').map(c => (
                            <li key={c.id} className="flex items-center gap-2">
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-amber-400" />
                              {c.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ padding: '24px', borderRadius: '24px' }} className="bg-gradient-to-br from-emerald-500/10 via-slate-800/40 to-slate-800/40 backdrop-blur-xl border border-emerald-500/20">
                  <div className="flex items-start gap-4">
                    <div style={{ width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0 }} className="bg-emerald-500/20 flex items-center justify-center">
                      <Target className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 style={{ marginBottom: '8px' }} className="text-white font-semibold">今週の目標</h3>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }} className="text-slate-300">
                        <li className="flex items-center gap-2">
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-emerald-400" />
                          1日10,000歩を5日間達成
                        </li>
                        <li className="flex items-center gap-2">
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-emerald-400" />
                          睡眠7時間以上をキープ
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'checkups' && (
          <div style={{ padding: '24px', borderRadius: '24px' }} className="bg-slate-800/40 backdrop-blur-xl border border-slate-700/50">
            <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">検査スケジュール</h2>
                <p style={{ marginTop: '4px' }} className="text-slate-500 text-sm">{age}歳の方に推奨される検査一覧</p>
              </div>
              <button onClick={() => setShowCheckupModal(true)} style={{ padding: '8px 16px', borderRadius: '12px' }} className="flex items-center gap-2 bg-cyan-500 font-medium text-white hover:bg-cyan-600 transition-all">
                <Plus className="w-4 h-4" />
                記録を追加
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recommendedCheckups.map((checkup) => {
                const Icon = checkup.icon;
                const status = getCheckupStatus(checkup.id, checkup.interval);
                const nextDate = getNextCheckupDate(checkup.id, checkup.interval);
                const lastDate = checkupRecords[checkup.id];

                return (
                  <div
                    key={checkup.id}
                    style={{ padding: '24px', borderRadius: '16px' }}
                    className={`border transition-all ${status === 'overdue' ? 'bg-rose-500/10 border-rose-500/30' :
                      status === 'upcoming' ? 'bg-amber-500/10 border-amber-500/30' :
                        'bg-slate-700/30 border-slate-600/30'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-5">
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px' }} className={`bg-gradient-to-br ${checkup.color} flex items-center justify-center`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold text-lg">{checkup.name}</h3>
                          <p style={{ marginTop: '4px' }} className="text-slate-400 text-sm">推奨頻度: {checkup.interval}ヶ月ごと | 開始年齢: {checkup.startAge}歳〜</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                        <div style={{ textAlign: 'right' }}>
                          <p className="text-slate-400 text-sm">前回受診</p>
                          <p className="text-white font-medium">{lastDate ? format(parseISO(lastDate), 'yyyy年M月d日', { locale: ja }) : '記録なし'}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p className="text-slate-400 text-sm">次回推奨</p>
                          <p className={`font-medium ${status === 'overdue' ? 'text-rose-400' : status === 'upcoming' ? 'text-amber-400' : 'text-white'}`}>
                            {nextDate ? format(nextDate, 'yyyy年M月d日', { locale: ja }) : '要設定'}
                          </p>
                        </div>
                        <CheckupStatusBadge status={status} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {recommendedCheckups.length === 0 && (
              <div style={{ padding: '64px 0', textAlign: 'center' }}>
                <p className="text-slate-400">プロファイルで生年月日を設定してください</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'blood' && (
          <div style={{ padding: '24px', borderRadius: '24px' }} className="bg-slate-800/40 backdrop-blur-xl border border-slate-700/50">
            <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">血液検査結果</h2>
                <p className="text-slate-500 text-sm">最新の検査データ</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '12px' }} className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-cyan-400" />
                  糖代謝
                </h3>
                <div>
                  <BloodTestRow name="空腹時血糖" data={bloodTestData.glucose} />
                  <BloodTestRow name="HbA1c" data={bloodTestData.hba1c} />
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '12px' }} className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-blue-400" />
                  脂質代謝
                </h3>
                <div>
                  <BloodTestRow name="総コレステロール" data={bloodTestData.cholesterolTotal} />
                  <BloodTestRow name="LDLコレステロール" data={bloodTestData.cholesterolLDL} />
                  <BloodTestRow name="HDLコレステロール" data={bloodTestData.cholesterolHDL} />
                  <BloodTestRow name="中性脂肪" data={bloodTestData.triglycerides} />
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '12px' }} className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-emerald-400" />
                  肝機能
                </h3>
                <div>
                  <BloodTestRow name="AST (GOT)" data={bloodTestData.ast} />
                  <BloodTestRow name="ALT (GPT)" data={bloodTestData.alt} />
                  <BloodTestRow name="γ-GTP" data={bloodTestData.gammaGtp} />
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '12px' }} className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%' }} className="bg-violet-400" />
                  腎機能・その他
                </h3>
                <div>
                  <BloodTestRow name="クレアチニン" data={bloodTestData.creatinine} />
                  <BloodTestRow name="尿酸" data={bloodTestData.uricAcid} />
                  <BloodTestRow name="ヘモグロビン" data={bloodTestData.hemoglobin} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showProfileModal && <ProfileModal />}
      {showCheckupModal && <CheckupRecordModal />}

      {/* データ管理モーダル */}
      {showDataModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowDataModal(false)}>
          <div style={{ padding: '32px', borderRadius: '24px' }} className="bg-slate-900 w-full max-w-md border border-slate-700/50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div style={{ marginBottom: '24px' }} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">データ管理</h2>
              <button onClick={() => setShowDataModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <button
                onClick={exportData}
                style={{ padding: '20px', borderRadius: '16px' }}
                className="flex items-center gap-4 bg-slate-800/60 border border-slate-700/50 hover:border-cyan-500/50 transition-all group"
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '12px' }} className="bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Download className="w-6 h-6 text-white" />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <span className="text-white font-medium block">データをエクスポート</span>
                  <span style={{ fontSize: '12px', marginTop: '4px' }} className="text-slate-500 block">JSONファイルとして保存</span>
                </div>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: '20px', borderRadius: '16px' }}
                className="flex items-center gap-4 bg-slate-800/60 border border-slate-700/50 hover:border-emerald-500/50 transition-all group"
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '12px' }} className="bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-white" />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <span className="text-white font-medium block">データをインポート</span>
                  <span style={{ fontSize: '12px', marginTop: '4px' }} className="text-slate-500 block">JSONファイルから復元</span>
                </div>
              </button>
            </div>

            <p style={{ marginTop: '20px', fontSize: '12px' }} className="text-slate-500 text-center">
              エクスポートしたファイルはバックアップや<br />別デバイスへの移行に使用できます
            </p>

            <button
              onClick={() => setShowDataModal(false)}
              style={{ marginTop: '16px', padding: '12px', borderRadius: '12px' }}
              className="w-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      {/* 非表示のファイル入力 */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={importData}
        accept=".json"
        style={{ display: 'none' }}
      />
    </div>
  );
}
