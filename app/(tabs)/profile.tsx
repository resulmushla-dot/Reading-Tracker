import * as ImagePicker from 'expo-image-picker'; // Importimi i librarisë
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ totalQuotes: 0, totalBooks: 0 });
  const [image, setImage] = useState<string | null>(null); // Ruajtja e fotos

  useEffect(() => {
    getProfile();
  }, []);

  async function getProfile() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      fetchStats(session.user.id);
    }
  }

  async function fetchStats(userId: string) {
    const { data } = await supabase.from('quotes').select('book').eq('user_id', userId);
    if (data) {
      const uniqueBooks = new Set(data.map(q => q.book.trim().toLowerCase()));
      setStats({
        totalQuotes: data.length,
        totalBooks: uniqueBooks.size
      });
    }
  }

  // Funksioni për të zgjedhur foton nga galeria
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Foto katrore
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert("Dalje", "A jeni i sigurt që dëshironi të dilni?", [
      { text: "Anulo", style: "cancel" },
      { text: "Dil", onPress: () => supabase.auth.signOut() }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          {/* Seksioni i Fotos së Profilit */}
          <TouchableOpacity onPress={pickImage} style={styles.imageWrapper}>
            {image ? (
              <Image source={{ uri: image }} style={styles.profileImage} />
            ) : (
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {user?.email?.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Text style={{color: '#FFF', fontSize: 10, fontWeight: 'bold'}}>EDIT</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{user?.email?.split('@')[0]}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Statistikat e Leximit</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalBooks}</Text>
              <Text style={styles.statLabel}>Libra</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalQuotes}</Text>
              <Text style={styles.statLabel}>Citate</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>DIL NGA LLOGARIA</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { 
    backgroundColor: '#6C63FF', 
    paddingVertical: 50, 
    alignItems: 'center', 
    borderBottomLeftRadius: 40, 
    borderBottomRightRadius: 40 
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  avatarCircle: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 5
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFF'
  },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: '#6C63FF' },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  userEmail: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  
  statsSection: { padding: 25 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 15 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCard: { 
    backgroundColor: '#F8F9FA', 
    width: '48%', 
    padding: 20, 
    borderRadius: 20, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEE'
  },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#000' },
  statLabel: { fontSize: 14, color: '#666' },
  
  actionSection: { padding: 25 },
  logoutBtn: { 
    backgroundColor: '#FFF', 
    borderWidth: 2, 
    borderColor: '#D32F2F', 
    padding: 18, 
    borderRadius: 15, 
    alignItems: 'center' 
  },
  logoutBtnText: { color: '#D32F2F', fontWeight: 'bold', fontSize: 16 }
});