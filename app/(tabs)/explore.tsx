import { useFocusEffect } from '@react-navigation/native';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text // Përdorim Text për kontroll më të fortë të ngjyrave
  ,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import { supabase } from '../../lib/supabase';

export default function ExploreScreen() {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const viewShotRef = useRef<any>(null);

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [editQuoteText, setEditQuoteText] = useState('');
  const [editBookTitle, setEditBookTitle] = useState('');
  const [isShareModalVisible, setIsShareModalVisible] = useState(false);
  const [quoteToShare, setQuoteToShare] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      fetchUserQuotes();
    }, [])
  );

  async function fetchUserQuotes() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data, error } = await supabase
          .from('quotes')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (data) setQuotes(data);
        if (error) throw error;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const handleDelete = async (quoteId: any) => {
    Alert.alert("Konfirmim", "A jeni i sigurt që dëshironi ta fshini?", [
      { text: "Jo", style: "cancel" },
      { text: "Po, Fshije", onPress: async () => {
          setQuotes(quotes.filter(q => q.id !== quoteId));
          const { error } = await supabase.from('quotes').delete().eq('id', quoteId);
          if (error) fetchUserQuotes();
      }}
    ]);
  };

  const handleUpdate = async () => {
    if (!editQuoteText.trim() || !editBookTitle.trim()) return;
    const { error } = await supabase
      .from('quotes')
      .update({ quote: editQuoteText, book: editBookTitle })
      .eq('id', selectedQuote.id);
    
    if (!error) {
      setIsEditModalVisible(false);
      fetchUserQuotes();
    }
  };

  const captureAndShare = async () => {
    if (viewShotRef.current) {
      const uri = await viewShotRef.current.capture();
      await Sharing.shareAsync(uri);
      setIsShareModalVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Biblioteka Ime</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchUserQuotes}>
          <Text style={styles.refreshBtnText}>RIFRESKO</Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#6C63FF" /></View>
      ) : (
        <FlatList
          data={quotes}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={fetchUserQuotes} tintColor="#6C63FF" />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.quoteText}>"{item.quote}"</Text>
              <Text style={styles.bookText}>— {item.book} (f. {item.page})</Text>
              
              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.btn, styles.shareBtn]} onPress={() => { setQuoteToShare(item); setIsShareModalVisible(true); }}>
                  <Text style={styles.btnText}>SHARE</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.btn, styles.editBtn]} onPress={() => { setSelectedQuote(item); setEditQuoteText(item.quote); setEditBookTitle(item.book); setIsEditModalVisible(true); }}>
                  <Text style={styles.btnText}>EDITO</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.btn, styles.deleteBtn]} onPress={() => handleDelete(item.id)}>
                  <Text style={[styles.btnText, { color: '#D32F2F' }]}>FSHIJ</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* MODAL EDITO */}
      <Modal visible={isEditModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ndrysho Citatin</Text>
            
            <Text style={styles.label}>Emri i Librit</Text>
            <TextInput style={styles.input} value={editBookTitle} onChangeText={setEditBookTitle} placeholder="Libri" placeholderTextColor="#666" />
            
            <Text style={styles.label}>Teksti i Citatit</Text>
            <TextInput style={[styles.input, styles.textArea]} value={editQuoteText} onChangeText={setEditQuoteText} multiline placeholderTextColor="#666" />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setIsEditModalVisible(false)}>
                <Text style={styles.closeBtnText}>MBYLL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
                <Text style={styles.saveBtnText}>RUAJ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL SHARE */}
      <Modal visible={isShareModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <ViewShot ref={viewShotRef} options={{ format: "jpg", quality: 0.9 }} style={styles.sharePreview}>
            <Text style={styles.shareQuote}>"{quoteToShare?.quote}"</Text>
            <Text style={styles.shareBook}>— {quoteToShare?.book}</Text>
          </ViewShot>
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsShareModalVisible(false)}>
              <Text style={styles.cancelBtnText}>ANULO</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sendBtn} onPress={captureAndShare}>
              <Text style={styles.sendBtnText}>DËRGO</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    padding: 25, 
    backgroundColor: '#6C63FF', 
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  refreshBtn: { backgroundColor: 'rgba(255,255,255,0.3)', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 10 },
  refreshBtnText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  card: { 
    backgroundColor: '#FFF', 
    padding: 20, 
    borderRadius: 20, 
    marginBottom: 15, 
    elevation: 4, 
    borderWidth: 2, 
    borderColor: '#000' // Kjo e bën kartën të dallohet shumë
  },
  quoteText: { fontSize: 17, fontStyle: 'italic', color: '#000', lineHeight: 24 },
  bookText: { fontSize: 15, fontWeight: 'bold', color: '#6C63FF', marginTop: 10 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 15 },
  btn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, width: '30%', alignItems: 'center', borderWidth: 1, borderColor: '#DDD' },
  shareBtn: { backgroundColor: '#F0F0F0' },
  editBtn: { backgroundColor: '#F0F0F0' },
  deleteBtn: { backgroundColor: '#FFF' },
  btnText: { fontWeight: 'bold', fontSize: 11, color: '#000' },
  
  // MODAL STYLES
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 20 },
  modalContent: { backgroundColor: '#FFF', borderRadius: 25, padding: 25, borderWidth: 2, borderColor: '#000' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#000', textAlign: 'center' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#000', marginBottom: 5 },
  input: { 
    backgroundColor: '#FFF', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 15, 
    borderWidth: 2, 
    borderColor: '#000', 
    color: '#000',
    fontSize: 16 
  },
  textArea: { height: 120, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', gap: 15, marginTop: 10 },
  
  // BUTTONS SPECIFIC
  closeBtn: { flex: 1, backgroundColor: '#555', padding: 16, borderRadius: 12, alignItems: 'center' },
  closeBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  saveBtn: { flex: 1, backgroundColor: '#000', padding: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  
  cancelBtn: { flex: 1, backgroundColor: '#D32F2F', padding: 16, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  sendBtn: { flex: 1, backgroundColor: '#2E7D32', padding: 16, borderRadius: 12, alignItems: 'center' },
  sendBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  sharePreview: { backgroundColor: '#6C63FF', padding: 40, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 2, borderColor: '#FFF' },
  shareQuote: { color: '#FFF', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  shareBook: { color: 'rgba(255,255,255,0.9)', fontSize: 16, marginTop: 15, fontWeight: 'bold' }
});