import Slider from '@react-native-community/slider';
import { User } from '@supabase/supabase-js';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text // Shtuar Text për kontroll më të mirë ngjyrash
  ,

  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { LineChart } from "react-native-chart-kit";
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';

const screenWidth = Dimensions.get("window").width;

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [quote, setQuote] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  
  const [totalQuotes, setTotalQuotes] = useState(0);
  const [totalBooks, setTotalBooks] = useState(0);
  const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [goal, setGoal] = useState(10); 

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchStats(session.user.id);
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchStats(session.user.id);
    });

    return () => { authListener.subscription.unsubscribe(); };
  }, []);

  async function fetchStats(userId: string) {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('book, created_at')
        .eq('user_id', userId);

      if (error) throw error;
      if (data) {
        setTotalQuotes(data.length);
        const uniqueBooks = new Set(data.map(item => item.book.trim().toLowerCase()));
        setTotalBooks(uniqueBooks.size);

        const days = [0, 0, 0, 0, 0, 0, 0]; 
        const now = new Date();
        
        data.forEach(q => {
          const qDate = new Date(q.created_at);
          const diffInDays = Math.floor((now.getTime() - qDate.getTime()) / (1000 * 3600 * 24));
          if (diffInDays < 7) {
            let dayIndex = qDate.getDay() - 1;
            if (dayIndex === -1) dayIndex = 6; 
            days[dayIndex]++;
          }
        });
        setWeeklyData(days);
      }
    } catch (err: any) {
      console.log("Gabim:", err.message);
    }
  }

  async function handleAuth() {
    if (!email || !password) { alert("Plotësoni të gjitha fushat."); return; }
    setLoading(true);
    try {
      if (isRegistering) {
        await supabase.auth.signUp({ email, password });
        alert("Llogaria u krijua!");
        setIsRegistering(false);
      } else {
        await supabase.auth.signInWithPassword({ email, password });
      }
    } catch (err: any) { alert(err.message); } 
    finally { setLoading(false); }
  }

  async function handleSave() {
    if (!quote.trim() || !bookTitle.trim()) { alert("Plotësoni të gjitha fushat!"); return; }
    setLoading(true);
    try {
      const { error } = await supabase.from('quotes').insert([
        { user_id: user?.id, book: bookTitle, page: page, quote: quote.trim() }
      ]);
      if (error) throw error;
      alert("✅ U ruajt!");
      setQuote(''); setBookTitle('');
      if (user) fetchStats(user.id);
    } catch (err: any) { alert("Gabim: " + err.message); } 
    finally { setLoading(false); }
  }

  if (authLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#6C63FF" /></View>;

  // --- SEKSIONI I LOGIN/REGISTER ---
  if (!user) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <ScrollView contentContainerStyle={styles.authScroll}>
          <Text style={styles.authTitle}>{isRegistering ? "Krijo Llogari" : "Hyrje"}</Text>
          
          <Text style={styles.blackLabel}>Email</Text>
          <TextInput 
            style={styles.input} 
            placeholder="shkruaj email-in..." 
            placeholderTextColor="#555" 
            value={email} 
            onChangeText={setEmail} 
            autoCapitalize="none" 
          />
          
          <Text style={styles.blackLabel}>Fjalëkalimi</Text>
          <TextInput 
            style={styles.input} 
            placeholder="shkruaj fjalëkalimin..." 
            placeholderTextColor="#555" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry 
          />

          <TouchableOpacity style={styles.authBtn} onPress={handleAuth} disabled={loading}>
            <Text style={styles.authBtnText}>{isRegistering ? "REGJISTROHU" : "HYR"}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)} style={{ marginTop: 25 }}>
            <Text style={{ color: '#6C63FF', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
                {isRegistering ? "Ke llogari? Hyr këtu" : "Nuk ke llogari? Regjistrohuni"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const progressPercent = Math.min(Math.round((totalBooks / goal) * 100), 100);

  // --- SEKSIONI DASHBOARD (PAS LOGINIT) ---
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.welcome}>Mirëseerdhe 👋</Text>
              <Text style={styles.userName}>{user.email?.split('@')[0]}</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={() => supabase.auth.signOut()}>
              <Text style={styles.logoutText}>Dil</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.goalCard}>
          <Text style={styles.cardTitle}>Progresi i Vitit</Text>
          <View style={styles.goalHeader}>
            <Text style={styles.goalText}>{totalBooks} nga {goal} libra</Text>
            <Text style={styles.goalPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Aktiviteti Javor</Text>
          <LineChart
            data={{
              labels: ["H", "M", "M", "E", "P", "S", "D"],
              datasets: [{ data: weeklyData }] 
            }}
            width={screenWidth - 70} 
            height={160}
            chartConfig={chartConfig}
            bezier
            style={styles.chartStyle}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}><Text style={styles.statNum}>{totalBooks}</Text><Text style={styles.statLab}>Librat</Text></View>
          <View style={styles.statCard}><Text style={styles.statNum}>{totalQuotes}</Text><Text style={styles.statLab}>Citate</Text></View>
          <View style={styles.statCard}><Text style={styles.statNum}>{page}</Text><Text style={styles.statLab}>Faqja</Text></View>
        </View>

        <View style={styles.inputCard}>
          <Text style={styles.cardTitle}>Shto Citat</Text>
          
          <Text style={styles.blackLabel}>Emri i Librit</Text>
          <TextInput 
            style={styles.bookInput} 
            value={bookTitle} 
            onChangeText={setBookTitle} 
            placeholder="Shkruaj emrin e librit..." 
            placeholderTextColor="#666"
          />

          <Text style={styles.pageText}>Faqja: {page}</Text>
          <Slider 
            style={{ width: '100%', height: 40 }} 
            minimumValue={1} 
            maximumValue={1000} 
            step={1} 
            value={page} 
            onValueChange={setPage} 
            minimumTrackTintColor="#6C63FF" 
            thumbTintColor="#6C63FF" 
          />

          <Text style={styles.blackLabel}>Citati</Text>
          <TextInput 
            style={styles.quoteInput} 
            placeholder="Shkruaj citatin këtu..." 
            placeholderTextColor="#666"
            multiline 
            value={quote} 
            onChangeText={setQuote} 
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
            <Text style={styles.saveBtnText}>RUAJ CITATIN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const chartConfig = {
  backgroundColor: "#ffffff",
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, 0.8)`, // Bërë më e mbyllur
  propsForDots: { r: "4", strokeWidth: "2", stroke: "#6C63FF" }
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  authContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  authScroll: { flexGrow: 1, justifyContent: 'center', padding: 25 },
  authTitle: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, color: '#000' },
  blackLabel: { color: '#000', fontWeight: 'bold', marginBottom: 5, fontSize: 14 },
  input: { 
    backgroundColor: '#FFF', 
    padding: 18, 
    borderRadius: 15, 
    marginBottom: 15, 
    borderWidth: 2, 
    borderColor: '#000', // Kornizë e zezë
    color: '#000',       // Teksti i zi
    fontSize: 16
  },
  authBtn: { backgroundColor: '#000', padding: 20, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  authBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  header: { padding: 25, paddingTop: 20, backgroundColor: '#6C63FF', borderBottomLeftRadius: 35, borderBottomRightRadius: 35, marginBottom: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  welcome: { fontSize: 14, color: '#DDD' },
  userName: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 10 },
  logoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  goalCard: { margin: 20, backgroundColor: '#FFF', borderRadius: 25, padding: 20, elevation: 3, borderWidth: 1, borderColor: '#EEE' },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 5 },
  goalPercent: { fontSize: 16, fontWeight: 'bold', color: '#6C63FF' },
  progressBarBackground: { height: 10, backgroundColor: '#F0F0F0', borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#6C63FF' },
  goalText: { fontSize: 14, color: '#000', fontWeight: '500' },
  chartCard: { marginHorizontal: 20, marginBottom: 20, backgroundColor: '#FFF', borderRadius: 25, padding: 15, elevation: 3, borderWidth: 1, borderColor: '#EEE' },
  chartStyle: { marginVertical: 8, borderRadius: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 },
  statCard: { backgroundColor: '#FFF', width: '30%', padding: 15, borderRadius: 20, alignItems: 'center', elevation: 2, borderWidth: 1, borderColor: '#EEE' },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  statLab: { fontSize: 12, color: '#444', fontWeight: 'bold' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 10 },
  inputCard: { margin: 20, backgroundColor: '#FFF', borderRadius: 25, padding: 25, elevation: 3, borderWidth: 1, borderColor: '#DDD' },
  bookInput: { 
    borderWidth: 2, 
    borderColor: '#000', 
    borderRadius: 10, 
    padding: 12, 
    marginBottom: 15, 
    fontSize: 16, 
    color: '#000',
    backgroundColor: '#FFF' 
  },
  pageText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#6C63FF', marginVertical: 10 },
  quoteInput: { 
    backgroundColor: '#FFF', 
    borderRadius: 15, 
    padding: 15, 
    height: 100, 
    marginBottom: 20, 
    textAlignVertical: 'top',
    borderWidth: 2,
    borderColor: '#000',
    color: '#000',
    fontSize: 16
  },
  saveBtn: { backgroundColor: '#6C63FF', padding: 18, borderRadius: 15, alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});