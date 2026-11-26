
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TRANG CHÍNH</Text>

      <TouchableOpacity
        style={styles.blueBox}
        onPress={() => router.push('/DanhSachThuoc')}
      >
        <Text style={styles.text}>DANH SÁCH THUỐC</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.redBox}
        onPress={() => router.push('/ThemThuoc')}
      >
        <Text style={styles.text}>TẠO THÊM THUỐC</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.pinkBox}
        onPress={() => router.push('/Profile')}
      >
        <Text style={styles.text}>TRANG CÁ NHÂN</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.greenBox}
        onPress={() => router.push('/ThongBao')}
      >
        <Text style={styles.text}>LỊCH SỬ</Text>
      </TouchableOpacity>

      {/* Màn hình theo dõi người thân */}
      <TouchableOpacity
        style={styles.familyBox}
        onPress={() => router.push('/(tabs)/NguoiThan')}
      >
        <Text style={styles.text}>NGƯỜI THÂN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    marginTop: -180,
    marginBottom: 40,
    fontWeight: 'bold',
  },
  blueBox: {
    backgroundColor: 'blue',
    width: '80%',
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  redBox: {
    backgroundColor: 'red',
    width: '80%',
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  pinkBox: {
    backgroundColor: 'pink',
    width: '80%',
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  greenBox: {
    backgroundColor: 'green',
    width: '80%',
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  familyBox: {
    backgroundColor: '#1565C0',
    width: '80%',
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
