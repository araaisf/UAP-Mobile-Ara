import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, 
  ActivityIndicator, SafeAreaView, Platform, Modal, ScrollView, 
  StatusBar, Alert, Image, Linking, KeyboardAvoidingView, LayoutAnimation, UIManager
} from 'react-native';
import * as ImagePicker from 'expo-image-picker'; // ALAT GALERI

// IMPORT FIREBASE (CUMA BUTUH FIRESTORE AJA)
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from "firebase/firestore";

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// ==========================================
// ⚠️ PASTE CONFIG FIREBASE KAMU DI SINI
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxx...", 
  authDomain: "xxxx.firebaseapp.com",
  projectId: "xxxx",
  storageBucket: "xxxx.appspot.com",
  messagingSenderId: "xxxx",
  appId: "1:xxxx:web:xxxx"
};
// ==========================================

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  // STATE LOGIN SIMULASI
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // STATE DATA
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [foto, setFoto] = useState(null); // Foto Base64
  const [instagram, setInstagram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [hobi, setHobi] = useState('');
  
  const [listTeman, setListTeman] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // STATE UI
  const [modalVisible, setModalVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [greeting, setGreeting] = useState('');

  // 1. LOAD DATA
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning ☀️');
    else if (hour < 18) setGreeting('Good Afternoon 🌤️');
    else setGreeting('Good Evening 🌙');

    const unsub = onSnapshot(collection(db, "teman_kelas"), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      setListTeman(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 2. FUNGSI BUKA GALERI (JURUS BASE64)
  const pickImage = async () => {
    // Minta izin galeri
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Kotak
      quality: 0.2, // ⚠️ WAJIB KECIL BIAR DATABASE GAK ERROR
      base64: true, // ⚠️ UBAH JADI TEKS
    });

    if (!result.canceled) {
      // Simpan sebagai teks panjang
      const source = 'data:image/jpeg;base64,' + result.assets[0].base64;
      setFoto(source);
    }
  };

  // 3. SIMPAN DATA (LANGSUNG KE DATABASE)
  const handleSimpan = async () => {
    if (!nama || !nim) return Alert.alert("Eits!", "Nama & NIM wajib diisi ya! ✨");
    
    try {
      // Kalau user gak pilih foto, pake default
      const finalFoto = foto || 'https://cdn-icons-png.flaticon.com/512/847/847969.png';

      const payload = { nama, nim, foto: finalFoto, instagram, whatsapp, hobi };

      if (editId) {
        await updateDoc(doc(db, "teman_kelas", editId), payload);
      } else {
        await addDoc(collection(db, "teman_kelas"), payload);
      }
      closeModal();
    } catch (e) { 
      // Kalau error, biasanya karena fotonya terlalu HD
      Alert.alert("Gagal", "Foto terlalu besar. Coba pilih foto lain yg lebih kecil ya! 🙏"); 
    }
  };

  // LOGIN & CRUD LAINNYA
  const handleLogin = () => { if(email && password) setIsLoggedIn(true); else Alert.alert("Ups", "Isi email & password bebas aja!"); };
  const handleLogout = () => { setIsLoggedIn(false); setEmail(''); setPassword(''); };
  
  const handleHapus = (id) => {
    Alert.alert("Hapus?", "Data hilang permanen.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => await deleteDoc(doc(db, "teman_kelas", id)) }
    ]);
  };

  const openEdit = (item) => {
    setNama(item.nama); setNim(item.nim); setFoto(item.foto);
    setInstagram(item.instagram); setWhatsapp(item.whatsapp); setHobi(item.hobi);
    setEditId(item.id);
    setModalVisible(true);
  };
  const closeModal = () => {
    setModalVisible(false); setEditId(null);
    setNama(''); setNim(''); setFoto(null); setInstagram(''); setWhatsapp(''); setHobi('');
  };

  // --- TAMPILAN ---
  if (!isLoggedIn) {
    return (
      <View style={styles.mainContainer}>
         <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
         <View style={styles.bgCircle1} /><View style={styles.bgCircle2} /><View style={styles.bgOverlay} />
         <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.loginContainer}>
           <View style={styles.loginGlass}>
              <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/295/295128.png' }} style={styles.loginIcon} />
              <Text style={styles.loginTitle}>{isRegistering ? "Create Account" : "Welcome Back"}</Text>
              <Text style={styles.loginSub}>Login Simulasi (Bypass MFA)</Text>
              <TextInput style={styles.inputGlass} placeholder="Email" placeholderTextColor="#aaa" value={email} onChangeText={setEmail}/>
              <TextInput style={styles.inputGlass} placeholder="Password" placeholderTextColor="#aaa" secureTextEntry={true} value={password} onChangeText={setPassword}/>
              <TouchableOpacity style={styles.saveBtn} onPress={handleLogin}><Text style={styles.saveBtnText}>{isRegistering ? "REGISTER" : "LOGIN"}</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}><Text style={styles.switchText}>{isRegistering ? "Sudah punya akun? Login" : "Daftar akun baru"}</Text></TouchableOpacity>
           </View>
         </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
      <View style={styles.bgCircle1} /><View style={styles.bgCircle2} /><View style={styles.bgOverlay} />

      <SafeAreaView style={{flex: 1}}>
        <View style={styles.header}>
          <View><Text style={styles.greeting}>{greeting}</Text><Text style={styles.headerTitle}>Ara's Gallery 📸</Text></View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtnSmall}><Text style={{fontSize:18}}>🚪</Text></TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => setProfileVisible(true)} style={styles.devTrigger}><Text style={styles.devTriggerText}>✨ Developed by Ara</Text></TouchableOpacity>

        {loading ? <ActivityIndicator size="large" color="#00d2ff" style={{marginTop: 100}} /> : (
          <FlatList
            data={listTeman}
            keyExtractor={item => item.id}
            contentContainerStyle={{padding: 20, paddingBottom: 100}}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.cardGlass}>
                <View style={styles.cardContent}>
                  <Image source={{ uri: item.foto }} style={styles.cardImage} />
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{item.nama}</Text>
                    <Text style={styles.cardNim}>{item.nim}</Text>
                    {item.hobi ? <Text style={styles.cardHobi}>⚡ {item.hobi}</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => openEdit(item)} style={styles.editBtn}><Text style={{fontSize: 16}}>📝</Text></TouchableOpacity>
                </View>
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'rgba(225, 48, 108, 0.15)'}]} onPress={() => item.instagram && Linking.openURL(`https://instagram.com/${item.instagram.replace('@','')}`)}><Text style={[styles.actionText, {color: '#E1306C'}]}>Instagram</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'rgba(37, 211, 102, 0.15)'}]} onPress={() => item.whatsapp && Linking.openURL(`https://wa.me/${item.whatsapp.replace(/^0/, '62')}`)}><Text style={[styles.actionText, {color: '#25D366'}]}>WhatsApp</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'rgba(255, 59, 48, 0.1)'}]} onPress={() => handleHapus(item.id)}><Text style={[styles.actionText, {color: '#FF3B30'}]}>Hapus</Text></TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}
        <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)} activeOpacity={0.8}><Text style={styles.fabText}>+</Text></TouchableOpacity>
      </SafeAreaView>

      {/* MODAL INPUT DENGAN IMAGE PICKER (BASE64) */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalGlass}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editId ? "Edit Data" : "New Connection"}</Text>
              <TouchableOpacity onPress={closeModal}><Text style={styles.closeText}>CLOSE</Text></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* TOMBOL PILIH FOTO */}
              <View style={{alignItems:'center', marginBottom:20}}>
                <TouchableOpacity onPress={pickImage} style={styles.imagePickerBtn}>
                  {foto ? (
                    <Image source={{ uri: foto }} style={{width:100, height:100, borderRadius:50}} />
                  ) : (
                    <View style={{alignItems:'center'}}>
                      <Text style={{fontSize:30}}>📸</Text>
                      <Text style={{color:'#aaa', fontSize:12, marginTop:5}}>Pilih dari Galeri</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionLabel}>IDENTITY</Text>
              <TextInput style={styles.inputGlass} placeholder="Full Name" value={nama} onChangeText={setNama} placeholderTextColor="#rgba(255,255,255,0.5)"/>
              <TextInput style={styles.inputGlass} placeholder="NIM" keyboardType="numeric" value={nim} onChangeText={setNim} placeholderTextColor="#rgba(255,255,255,0.5)"/>
              
              <Text style={styles.sectionLabel}>DETAILS</Text>
              <TextInput style={styles.inputGlass} placeholder="Hobi / Minat" value={hobi} onChangeText={setHobi} placeholderTextColor="#rgba(255,255,255,0.5)"/>
              <TextInput style={styles.inputGlass} placeholder="Instagram (tanpa @)" value={instagram} onChangeText={setInstagram} placeholderTextColor="#rgba(255,255,255,0.5)"/>
              <TextInput style={styles.inputGlass} placeholder="WhatsApp (08xx)" keyboardType="numeric" value={whatsapp} onChangeText={setWhatsapp} placeholderTextColor="#rgba(255,255,255,0.5)"/>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSimpan}>
                  <Text style={styles.saveBtnText}>{editId ? "SIMPAN PERUBAHAN" : "SIMPAN DATA"}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* DEVELOPER MODAL */}
      <Modal visible={profileVisible} animationType="fade" transparent={true}>
        <View style={styles.devOverlay}>
          <View style={styles.devCard}>
            <TouchableOpacity style={styles.closeDev} onPress={() => setProfileVisible(false)}><Text style={{color:'white', fontSize:20}}>✕</Text></TouchableOpacity>
            <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/6997/6997662.png' }} style={styles.devPic} />
            <Text style={styles.devName}>Isna Saharal Fitrah</Text>
            <Text style={styles.devSub}>Mobile Developer</Text>
            <TouchableOpacity style={styles.igBtn} onPress={() => Linking.openURL('https://instagram.com/araaisf')}><Text style={styles.igBtnText}>@araaisf</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#0f0c29' },
  bgCircle1: { position: 'absolute', top: -100, left: -50, width: 300, height: 300, borderRadius: 150, backgroundColor: '#302b63' },
  bgCircle2: { position: 'absolute', bottom: -50, right: -50, width: 400, height: 400, borderRadius: 200, backgroundColor: '#24243e' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  loginContainer: { flex: 1, justifyContent: 'center', padding: 20 },
  loginGlass: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 30, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center' },
  loginIcon: { width: 80, height: 80, marginBottom: 20, tintColor: '#00d2ff' },
  loginTitle: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 5 },
  loginSub: { fontSize: 14, color: '#aaa', marginBottom: 30 },
  switchText: { color: '#00d2ff', marginTop: 20, fontWeight: 'bold' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, paddingTop: Platform.OS === 'android' ? 40 : 20 },
  greeting: { color: '#00d2ff', fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  headerTitle: { color: 'white', fontSize: 28, fontWeight: '800' },
  logoutBtnSmall: { backgroundColor: 'rgba(255,59,48,0.2)', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  devTrigger: { marginHorizontal: 25, marginBottom: 15, padding: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, alignItems: 'center' },
  devTriggerText: { color: '#aaa', fontSize: 12, fontWeight: '600' },
  cardGlass: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  cardContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  cardImage: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  cardInfo: { flex: 1, marginLeft: 15 },
  cardName: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  cardNim: { color: '#ccc', fontSize: 14 },
  cardHobi: { color: '#ffd700', fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  editBtn: { padding: 5 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  actionText: { fontSize: 12, fontWeight: 'bold' },
  fab: { position: 'absolute', bottom: 30, alignSelf: 'center', width: 65, height: 65, borderRadius: 35, backgroundColor: '#00d2ff', alignItems: 'center', justifyContent: 'center', elevation: 10 },
  fabText: { fontSize: 36, color: 'white', marginTop: -4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.8)' },
  modalGlass: { backgroundColor: '#1a1a2e', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, height: '80%', borderWidth: 1, borderColor: '#302b63' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  closeText: { color: '#ff4757', fontWeight: 'bold' },
  sectionLabel: { color: '#00d2ff', fontSize: 12, fontWeight: 'bold', marginBottom: 10, marginTop: 15, letterSpacing: 1 },
  inputGlass: { backgroundColor: 'rgba(255,255,255,0.05)', color: 'white', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  saveBtn: { backgroundColor: '#00d2ff', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 30, marginBottom: 50 },
  saveBtnText: { color: '#0f0c29', fontWeight: '900', fontSize: 16 },
  imagePickerBtn: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#00d2ff', borderStyle: 'dashed' },
  devOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  devCard: { width: '100%', backgroundColor: '#16213e', borderRadius: 25, padding: 30, alignItems: 'center', borderWidth: 1, borderColor: '#00d2ff' },
  closeDev: { position: 'absolute', top: 15, right: 20 },
  devPic: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#ffd700', marginBottom: 20 },
  devName: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  devSub: { color: '#00d2ff', fontSize: 16, marginBottom: 20 },
  igBtn: { backgroundColor: 'white', width: '100%', padding: 15, borderRadius: 30, alignItems: 'center' },
  igBtnText: { color: 'black', fontWeight: '900', letterSpacing: 1 }
});