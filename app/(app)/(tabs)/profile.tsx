import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Platform,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/context/ThemeContext';
import { useAppStore } from '@/store';
import { getProfile, updateProfile, uploadProfileImage } from '@/services/auth';
import { CircleUser as UserIcon, Calendar as GenderIcon, Cake, Ruler, Weight, CreditCard as Edit3 } from 'lucide-react-native';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Header from '@/components/ui/Header';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const token = useAppStore((s) => s.token)!;
  const setUserStore = useAppStore((s) => s.setUser);
  const currentUser = useAppStore((s) => s.user);

  const [user, setUser] = useState({
    fullName: '',
    gender: '',
    age: '',
    height: '',
    weight: '',
    birthday: '',
    profileImage: '',
  });
  const [formData, setFormData] = useState(user);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfile = async () => {
    setRefreshing(true);
    try {
      const res = await getProfile(token);
      const u = res.user;
      setUser({
        fullName: u.fullName,
        gender: u.gender,
        age: u.age.toString(),
        height: u.height.toString(),
        weight: u.weight.toString(),
        birthday: u.birthday,
        profileImage: u.profileImage,
      });
    } catch (e) {
      console.error('Error fetching profile', e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async () => {
    setIsLoading(true);
    try {
      const updated = await updateProfile(token, {
        fullName: formData.fullName,
        gender: formData.gender,
        age: parseInt(formData.age, 10),
        height: parseInt(formData.height, 10),
        weight: parseInt(formData.weight, 10),
        birthday: formData.birthday,
      });
      setUserStore(updated.user);
      setUser({
        fullName: updated.user.fullName,
        gender: updated.user.gender,
        age: updated.user.age.toString(),
        height: updated.user.height.toString(),
        weight: updated.user.weight.toString(),
        birthday: updated.user.birthday,
        profileImage: updated.user.profileImage,
      });
      setIsModalVisible(false);
    } catch (e) {
      console.error('Update failed', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImagePick = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        const uploaded = await uploadProfileImage(token, res.assets[0].uri);
        setUser((u) => ({ ...u, profileImage: uploaded.profileImage }));
        await updateProfile(token, { profileImage: uploaded.profileImage });
        setUserStore({ ...currentUser!, profileImage: uploaded.profileImage });
      }
    } catch (err) {
      console.error('Image upload failed', err);
    }
  };

  const handleEditPress = () => {
    setFormData(user);
    setIsModalVisible(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#111' : '#f5f5f5' }]}>
      <Image
        source={{
          uri: 'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg',
        }}
        style={styles.backgroundImage}
        blurRadius={20}
      />

      <Header title="Profile" />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 100 },
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchProfile} />
        }
      >
        <View
          style={[
            styles.profileHeader,
            { backgroundColor: `${isDark ? '#222' : '#fff'}CC` },
          ]}
        >
          <TouchableOpacity onPress={handleImagePick}>
            <View style={styles.imageContainer}>
              <Image
                source={
                  user.profileImage
                    ? { uri: user.profileImage }
                    : { uri: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg' }
                }
                style={styles.profileImage}
              />
              <View style={styles.editOverlay}>
                <Edit3 size={24} color="#fff" />
              </View>
            </View>
          </TouchableOpacity>
          
          <Text style={[styles.name, { color: isDark ? '#fff' : '#333' }]}>
            {user.fullName}
          </Text>
          
          <Button
            title="Edit Profile"
            onPress={handleEditPress}
            type="outline"
            icon={<Edit3 size={20} color={isDark ? '#fff' : '#4C1D95'} />}
            style={styles.editButton}
          />
        </View>

        <View
          style={[
            styles.statsContainer,
            { backgroundColor: `${isDark ? '#222' : '#fff'}CC` },
          ]}
        >
          {[
            { label: 'Height (cm)', value: user.height },
            { label: 'Weight (kg)', value: user.weight },
            { label: 'Age', value: user.age },
          ].map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <View
                  style={[
                    styles.statDivider,
                    { backgroundColor: isDark ? '#444' : '#ddd' },
                  ]}
                />
              )}
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: isDark ? '#fff' : '#333' }]}>
                  {item.value}
                </Text>
                <Text
                  style={[styles.statLabel, { color: isDark ? '#bbb' : '#666' }]}
                >
                  {item.label}
                </Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        <View
          style={[
            styles.detailsCard,
            { backgroundColor: `${isDark ? '#222' : '#fff'}CC` },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#333' }]}>
            Personal Information
          </Text>

          {[
            { icon: UserIcon, label: 'Full Name', value: user.fullName },
            { icon: GenderIcon, label: 'Gender', value: user.gender },
            { icon: Cake, label: 'Birthday', value: user.birthday },
            { icon: Ruler, label: 'Height', value: `${user.height} cm` },
            { icon: Weight, label: 'Weight', value: `${user.weight} kg` },
          ].map((item, i) => (
            <View
              key={i}
              style={[
                styles.detailItem,
                { backgroundColor: `${isDark ? '#333' : '#f5f5f5'}CC` },
              ]}
            >
              <item.icon size={24} color={isDark ? '#fff' : '#4C1D95'} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={[styles.detailLabel, { color: isDark ? '#bbb' : '#666' }]}
                >
                  {item.label}
                </Text>
                <Text style={[styles.detailValue, { color: isDark ? '#fff' : '#333' }]}>
                  {item.value}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      {isModalVisible && (
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? '#222' : '#fff' },
            ]}
          >
            <Text style={[styles.modalTitle, { color: isDark ? '#fff' : '#333' }]}>
              Edit Profile
            </Text>

            <ScrollView style={styles.modalScroll}>
              <Input
                label="Full Name"
                value={formData.fullName}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, fullName: text }))}
                style={styles.input}
              />

              <View style={styles.genderContainer}>
                <Text style={[styles.label, { color: isDark ? '#ddd' : '#555' }]}>
                  Gender
                </Text>
                <View style={styles.genderButtons}>
                  {['Male', 'Female'].map((gender) => (
                    <Button
                      key={gender}
                      title={gender}
                      onPress={() => setFormData((prev) => ({ ...prev, gender }))}
                      type={formData.gender === gender ? 'primary' : 'outline'}
                      style={styles.genderButton}
                    />
                  ))}
                </View>
              </View>

              <Input
                label="Age"
                value={formData.age}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, age: text }))}
                keyboardType="numeric"
                style={styles.input}
              />

              <Input
                label="Height (cm)"
                value={formData.height}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, height: text }))}
                keyboardType="numeric"
                style={styles.input}
              />

              <Input
                label="Weight (kg)"
                value={formData.weight}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, weight: text }))}
                keyboardType="numeric"
                style={styles.input}
              />

              <Input
                label="Birthday"
                value={formData.birthday}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, birthday: text }))}
                placeholder="YYYY-MM-DD"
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.5,
  },
  content: {
    padding: 16,
  },
  profileHeader: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
      web: { boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
    }),
  },
  imageContainer: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  editOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4C1D95',
    borderRadius: 20,
    padding: 8,
  },
  name: {
    fontSize: 24,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 8,
  },
  editButton: {
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  statDivider: {
    width: 1,
    height: '80%',
    alignSelf: 'center',
    opacity: 0.2,
  },
  detailsCard: {
    padding: 24,
    borderRadius: 24,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  detailValue: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 24,
    padding: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'Inter-SemiBold',
    marginBottom: 24,
    textAlign: 'center',
  },
  modalScroll: {
    maxHeight: '70%',
  },
  input: {
    marginBottom: 16,
  },
  genderContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    marginBottom: 8,
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 6,
  },
});