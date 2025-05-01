import React, { useEffect, useState, useCallback } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Platform,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as ImagePicker from 'expo-image-picker'
import DateTimePickerModal from 'react-native-modal-datetime-picker'
import Toast from 'react-native-toast-message'

import { useTheme } from '@/context/ThemeContext'
import { useAppStore } from '@/store'
import { getProfile, updateProfile, uploadProfileImage } from '@/services/auth'
import { useAuth } from '@/context/AuthContext'
import {
  CircleUser as UserIcon,
  Cake as CakeIcon,
  Ruler,
  Weight,
  Mars,
  Venus,
  CreditCard as Edit3,
} from 'lucide-react-native'

import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Header from '@/components/ui/Header'
import useRefresh from '@/hooks/useRefresh'        //  👈 NEW

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { actualTheme } = useTheme()
  const isDark = actualTheme === 'dark'

  const { logout } = useAuth()
  const token          = useAppStore((s) => s.token)!
  const setUserStore   = useAppStore((s) => s.setUser)
  const currentUser    = useAppStore((s) => s.user)

  const [user, setUser] = useState({
    fullName: '',
    gender: '',
    age: '',
    height: '',
    weight: '',
    birthday: '',
    profileImage: '',
  })
  const [formData, setFormData]           = useState(user)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isLoading, setIsLoading]         = useState(false)
  const [isDatePickerVisible, setDatePickerVisible] = useState(false)
  const [isImageLoading, setImageLoading] = useState(false)

  /** ------------------------------------------------------------
   *  Pull-to-Refresh: 1) declare fetchProfile   2) plug the hook
   * -----------------------------------------------------------*/
  const fetchProfile = useCallback(async () => {
    try {
      const res = await getProfile(token)
      const u   = res.user
      setUser({
        fullName:     u.fullName,
        gender:       u.gender,
        age:          u.age.toString(),
        height:       u.height.toString(),
        weight:       u.weight.toString(),
        birthday:     u.birthday,
        profileImage: u.profileImage,
      })
    } catch (e: any) {
      console.error('Error fetching profile', e)
      Toast.show({ type: 'error', text1: 'Failed to load profile' })
    }
  }, [token])

  const { refreshing, onRefresh } = useRefresh(fetchProfile)

  /* initial load */
  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  /* ----------------------------- handlers ------------------------------ */

  const handleUpdateProfile = async () => {
    setIsLoading(true)
    try {
      const updated = await updateProfile(token, {
        fullName: formData.fullName,
        gender:   formData.gender,
        age:      parseInt(formData.age, 10),
        height:   parseInt(formData.height, 10),
        weight:   parseInt(formData.weight, 10),
        birthday: formData.birthday,
      })
      setUserStore(updated.user)
      setUser({
        fullName:     updated.user.fullName,
        gender:       updated.user.gender,
        age:          updated.user.age.toString(),
        height:       updated.user.height.toString(),
        weight:       updated.user.weight.toString(),
        birthday:     updated.user.birthday,
        profileImage: updated.user.profileImage,
      })
      setIsModalVisible(false)
      Toast.show({ type: 'success', text1: 'Profile updated successfully' })
    } catch (e: any) {
      console.error('Update failed', e)
      Toast.show({ type: 'error', text1: 'Update failed', text2: e.message })
    } finally {
      setIsLoading(false)
    }
  }

  const handleImagePick = async () => {
    setImageLoading(true)
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes:     ImagePicker.MediaTypeOptions.Images,
        allowsEditing:  true,
        aspect:         [1, 1],
        quality:        0.8,
      })
      if (!res.canceled && res.assets?.[0]?.uri) {
        const uploaded = await uploadProfileImage(token, res.assets[0].uri)
        setUser((u) => ({ ...u, profileImage: uploaded.profileImage }))
        await updateProfile(token, { profileImage: uploaded.profileImage })
        setUserStore({ ...currentUser!, profileImage: uploaded.profileImage })
        Toast.show({ type: 'success', text1: 'Profile image updated' })
      }
    } catch (err: any) {
      console.error('Image upload failed', err)
      Toast.show({ type: 'error', text1: 'Image upload failed' })
    } finally {
      setImageLoading(false)
    }
  }

  const handleEditPress = () => {
    setFormData(user)
    setIsModalVisible(true)
  }

  const niceDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'long',
      day:   'numeric',
      year:  'numeric',
    })

  /* ------------------------------- UI --------------------------------- */

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#111' : '#f5f5f5' }]}>
      {/* Background */}
      <Image
        source={{ uri: 'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg' }}
        style={styles.backgroundImage}
        blurRadius={20}
      />

      {/* Header */}
      <Header title="Profile" />

      {/* Content */}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* ---------- top card ---------- */}
        <View style={[styles.profileHeader, { backgroundColor: `${isDark ? '#222' : '#fff'}CC` }]}>
          <View>
            <TouchableOpacity onPress={handleImagePick}>
              <Image
                source={{
                  uri:
                    user.profileImage ||
                    'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg',
                }}
                style={styles.avatar}
              />
              <View style={styles.cameraOverlay}>
                <Edit3 size={20} color="#fff" />
              </View>
            </TouchableOpacity>
            {isImageLoading && (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator size="large" color="#fff" />
              </View>
            )}
          </View>

          <Text style={[styles.name, { color: isDark ? '#fff' : '#333' }]}>
            {user.fullName}
          </Text>

          <Button
            title="Edit Profile"
            onPress={handleEditPress}
            type="outline"
            icon={<Edit3 size={18} color={isDark ? '#fff' : '#4C1D95'} />}
            style={styles.editButton}
          />
        </View>

        {/* ---------- stats ---------- */}
        <View style={[styles.statsContainer, { backgroundColor: `${isDark ? '#222' : '#fff'}CC` }]}>
          {[
            { label: 'Height', value: `${user.height} cm` },
            { label: 'Weight', value: `${user.weight} kg` },
            { label: 'Age',    value: user.age },
          ].map((it, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <View style={[styles.statDivider, { backgroundColor: isDark ? '#444' : '#ddd' }]} />
              )}
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: isDark ? '#fff' : '#333' }]}>
                  {it.value}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? '#bbb' : '#666' }]}>
                  {it.label}
                </Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* ---------- details ---------- */}
        <View style={[styles.detailsCard, { backgroundColor: `${isDark ? '#222' : '#fff'}CC` }]}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}>
            Personal Information
          </Text>
          {[
            { icon: UserIcon, label: 'Full Name', value: user.fullName },
            { icon: Mars,     label: 'Gender',    value: user.gender === 'male' ? 'Man' : 'Woman' },
            { icon: CakeIcon, label: 'Birthday',  value: niceDate(user.birthday) },
            { icon: Ruler,    label: 'Height',    value: `${user.height} cm` },
            { icon: Weight,   label: 'Weight',    value: `${user.weight} kg` },
          ].map((it, i) => (
            <View
              key={i}
              style={[
                styles.detailItem,
                { backgroundColor: `${isDark ? '#333' : '#f5f5f5'}CC` },
              ]}
            >
              <it.icon size={20} color={isDark ? '#fff' : '#4C1D95'} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.detailLabel, { color: isDark ? '#bbb' : '#666' }]}>
                  {it.label}
                </Text>
                <Text style={[styles.detailValue, { color: isDark ? '#fff' : '#333' }]}>
                  {it.value}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <Button title="Logout" onPress={logout} type="outline" style={styles.logoutButton} />
      </ScrollView>

      {/* ---------- Edit modal ---------- */}
      {isModalVisible && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#222' : '#fff' }]}>
            <Text style={[styles.modalTitle, { color: isDark ? '#fff' : '#333' }]}>
              Edit Profile
            </Text>
            <ScrollView style={styles.modalScroll}>
              <Input
                label="Full Name"
                value={formData.fullName}
                onChangeText={(t) => setFormData((p) => ({ ...p, fullName: t }))}
                style={styles.input}
              />
              <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>I am a</Text>
              <View style={styles.genderButtons}>
                {['male', 'female'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[
                      styles.genderOption,
                      formData.gender === g && styles.genderOptionSelected,
                    ]}
                    onPress={() => setFormData((p) => ({ ...p, gender: g }))}
                  >
                    {g === 'male' ? (
                      <Mars size={20} color={formData.gender === g ? '#fff' : '#4C1D95'} />
                    ) : (
                      <Venus size={20} color={formData.gender === g ? '#fff' : '#4C1D95'} />
                    )}
                    <Text
                      style={[
                        styles.genderText,
                        formData.gender === g && styles.genderTextSelected,
                      ]}
                    >
                      {g === 'male' ? 'Man' : 'Woman'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Input
                label="Age"
                value={formData.age}
                onChangeText={(t) => setFormData((p) => ({ ...p, age: t }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>Birthday</Text>
              <TouchableOpacity
                style={[styles.datePickerButton, { borderColor: isDark ? '#555' : '#ccc' }]}
                onPress={() => setDatePickerVisible(true)}
              >
                <CakeIcon size={18} color={isDark ? '#fff' : '#4C1D95'} />
                <Text style={[styles.datePickerText, { color: isDark ? '#fff' : '#333' }]}>
                  {formData.birthday ? niceDate(formData.birthday) : 'Select date'}
                </Text>
              </TouchableOpacity>
              <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                onConfirm={(date) => {
                  setDatePickerVisible(false)
                  setFormData((p) => ({ ...p, birthday: date.toISOString() }))
                }}
                onCancel={() => setDatePickerVisible(false)}
              />
              <Input
                label="Height (cm)"
                value={formData.height}
                onChangeText={(t) => setFormData((p) => ({ ...p, height: t }))}
                keyboardType="numeric"
                style={styles.input}
              />
              <Input
                label="Weight (kg)"
                value={formData.weight}
                onChangeText={(t) => setFormData((p) => ({ ...p, weight: t }))}
                keyboardType="numeric"
                style={styles.input}
              />
            </ScrollView>
            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => setIsModalVisible(false)}
                type="outline"
                style={styles.modalButton}
              />
              <Button
                title="Save"
                onPress={handleUpdateProfile}
                loading={isLoading}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      )}

      {/* Toast with offset below header */}
      <Toast position="top" topOffset={insets.top + 60} />
    </View>
  )
}

/* ---------------------------- styles ---------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundImage: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
  content: { padding: 16 },
  profileHeader: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    ...Platform.select({
      ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12 },
      android: { elevation: 8 },
      web:     { boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
    }),
  },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 16 },
  cameraOverlay: { position: 'absolute', bottom: 8, right: 8, backgroundColor: '#4C1D95', padding: 6, borderRadius: 16 },
  avatarOverlay: {
    position: 'absolute', top: 0, left: 0, width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 24, fontFamily: 'Inter-SemiBold', marginBottom: 8 },
  editButton: { paddingHorizontal: 20 },
  logoutButton: { marginTop: 12, borderColor: '#e53935' },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderRadius: 24, marginBottom: 16 },
  statDivider: { width: 1, height: '80%', alignSelf: 'center', opacity: 0.2 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontFamily: 'Inter-SemiBold', marginBottom: 4 },
  statLabel: { fontSize: 14, fontFamily: 'Inter-Regular' },
  detailsCard: { padding: 24, borderRadius: 24, gap: 16 },
  sectionTitle: { fontSize: 20, fontFamily: 'Inter-SemiBold', marginBottom: 16 },
  detailItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 12 },
  detailLabel: { fontSize: 14, fontFamily: 'Inter-Regular' },
  detailValue: { fontSize: 16, fontFamily: 'Inter-SemiBold' },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                  backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', maxHeight: '80%', borderRadius: 24, padding: 24 },
  modalTitle:   { fontSize: 24, fontFamily: 'Inter-SemiBold', marginBottom: 24, textAlign: 'center' },
  modalScroll:  { maxHeight: '70%' },
  input:        { marginBottom: 16 },
  label:        { fontSize: 14, fontFamily: 'Inter-Medium', marginBottom: 8 },
  genderButtons:{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  genderOption: { flexDirection: 'row', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: '#4C1D95', borderRadius: 12 },
  genderOptionSelected: { backgroundColor: '#4C1D95' },
  genderText:  { marginLeft: 8, fontFamily: 'Inter-SemiBold', color: '#4C1D95' },
  genderTextSelected: { color: '#fff' },
  datePickerButton: { flexDirection: 'row', alignItems: 'center', padding: 12, borderWidth: 1, borderRadius: 12, marginBottom: 16 },
  datePickerText: { marginLeft: 8, fontFamily: 'Inter-Regular' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 },
  modalButton:  { flex: 1, marginHorizontal: 6 },
})
