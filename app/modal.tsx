import { Link } from 'expo-router';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ModalScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Edito Citatin</ThemedText>
      
      {/* Ky është butoni që tani duket si buton i vërtetë dhe dallohet mirë */}
      <Link href="/" dismissTo asChild>
        <TouchableOpacity style={styles.buttonClose}>
          <ThemedText style={styles.buttonText}>MBYLL</ThemedText>
        </TouchableOpacity>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff', // Sigurohemi që sfondi të jetë i bardhë për kontrast
  },
  title: {
    color: '#000', // Shkronjat e titullit të zeza të forta
    marginBottom: 20,
    fontWeight: 'bold',
  },
  buttonClose: {
    marginTop: 20,
    backgroundColor: '#222', // Sfond i zi i mbyllur që të dallohet menjëherë
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '80%', // E bëjmë më të gjerë që të jetë lehtë për t'u prekur
    alignItems: 'center',
    elevation: 3, // Hije për Android
    shadowColor: '#000', // Hije për iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: '#fff', // Teksti i bardhë mbi butonin e zi
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});