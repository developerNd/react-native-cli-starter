const fs = require('fs');

const files = [
    'f:/LeadBajar/LeadBajaarApp/src/screens/MeetingDetailsScreen_new.tsx',
    'f:/LeadBajar/LeadBajaarApp/src/screens/MeetingsSearchScreen_new.tsx'
];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Replace Expo imports with React Native CLI equivalents
    content = content.replace(
        "import { MaterialIcons } from '@expo/vector-icons';",
        "import MaterialIcons from 'react-native-vector-icons/MaterialIcons';"
    );

    content = content.replace(
        "import { useRouter } from 'expo-router';",
        "import { useNavigation } from '@react-navigation/native';"
    );

    // Replace router with navigation
    content = content.replace(/const router = useRouter\(\);/g, 'const navigation = useNavigation<any>();');

    // Replace router.push and router.back
    content = content.replace(/router\.push\('\/meetings-search'\)/g, "navigation.navigate('MeetingsSearch')");
    content = content.replace(/router\.push\('\/meeting-details'\)/g, "navigation.navigate('MeetingDetails')");
    content = content.replace(/router\.push\('\/notifications'\)/g, "navigation.navigate('Notifications')");
    content = content.replace(/router\.back\(\)/g, 'navigation.goBack()');

    // Replace alert with Alert.alert
    content = content.replace(/\balert\(/g, 'Alert.alert(');

    // Fix theme import path
    content = content.replace("from '../constants/theme'", "from '../constants/theme'");
    content = content.replace("from '../../constants/theme'", "from '../constants/theme'");

    // Add Alert to imports if not already there
    if (!content.includes('Alert,')) {
        content = content.replace(
            'from \'react-native\';',
            'Alert,\n} from \'react-native\';'
        );
    }

    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated: ${file}`);
});

console.log('All files updated successfully!');
