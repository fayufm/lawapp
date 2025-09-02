import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { RootStackParamList, TabParamList } from '../types/navigation';

// Screens
import {
  HomeScreen,
  SearchScreen,
  ChatScreen,
  ChatDetailScreen,
  ProfileScreen,
  LoginScreen,
  RegisterScreen,
  LawyerDetailScreen,
  LawyerProfileManagementScreen,
  ConsultationRequestsScreen,
  CreateConsultationScreen,
  CommissionScreen,
  CommissionDetailScreen,
  CreateCommissionScreen,
  AvailableCommissionsScreen,
  LawyerBiddingScreen,
  CommissionAgreementScreen,
  CommissionProgressScreen,
  PaymentScreen,
} from '../screens';
import PersonalInfoScreen from '../screens/PersonalInfoScreen';
import SettingsScreen from '../screens/SettingsScreen';
import HelpCenterScreen from '../screens/HelpCenterScreen';
import AboutScreen from '../screens/AboutScreen';
import MyCasesScreen from '../screens/MyCasesScreen';
import FavoriteLawyersScreen from '../screens/FavoriteLawyersScreen';
import ClientReviewsScreen from '../screens/ClientReviewsScreen';
import CaseDetailScreen from '../screens/CaseDetailScreen';
import ConsultationDetailScreen from '../screens/ConsultationDetailScreen';
import OnlineSupportScreen from '../screens/OnlineSupportScreen';
import NotificationManagementScreen from '../screens/NotificationManagementScreen';
import LawyerAnalyticsScreen from '../screens/LawyerAnalyticsScreen';
import AdvancedSearchScreen from '../screens/AdvancedSearchScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../screens/TermsOfServiceScreen';
import LawyerReviewsScreen from '../screens/LawyerReviewsScreen';
import FirmDetailScreen from '../screens/FirmDetailScreen';
import LawyerAttachmentsScreen from '../screens/LawyerAttachmentsScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import VerifyResetCodeScreen from '../screens/auth/VerifyResetCodeScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import CaseTrackingScreen from '../screens/CaseTrackingScreen';
import AddCaseScreen from '../screens/AddCaseScreen';
import CommunityScreen from '../screens/CommunityScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import UserManualScreen from '../screens/UserManualScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator = () => {
  const { user } = useAuth();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Search') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Commission') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      {user?.userType === 'client' && (
        <Tab.Screen 
          name="Search" 
          component={SearchScreen} 
          options={{ title: '找律师' }}
        />
      )}
      {user?.userType === 'lawyer' && (
        <Tab.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: '接单中心' }}
        />
      )}
      <Tab.Screen 
        name="Commission" 
        component={CommissionScreen} 
        options={{ title: '委托' }}
      />
      <Tab.Screen 
        name="Chat" 
        component={ChatScreen} 
        options={{ title: '消息' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: '我的' }}
      />
    </Tab.Navigator>
  );
};

export default function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // 或者显示加载屏幕
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            <Stack.Screen name="LawyerDetail" component={LawyerDetailScreen} />
            <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
            <Stack.Screen name="LawyerProfileManagement" component={LawyerProfileManagementScreen} />
            <Stack.Screen name="ConsultationRequests" component={ConsultationRequestsScreen} />
            <Stack.Screen name="CreateConsultation" component={CreateConsultationScreen} />
            <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
            <Stack.Screen name="MyCases" component={MyCasesScreen} />
            <Stack.Screen name="FavoriteLawyers" component={FavoriteLawyersScreen} />
            <Stack.Screen name="ClientReviews" component={ClientReviewsScreen} />
            <Stack.Screen name="CaseDetail" component={CaseDetailScreen} />
            <Stack.Screen name="ConsultationDetail" component={ConsultationDetailScreen} />
            <Stack.Screen name="OnlineSupport" component={OnlineSupportScreen} />
            <Stack.Screen name="NotificationManagement" component={NotificationManagementScreen} />
            <Stack.Screen name="LawyerAnalytics" component={LawyerAnalyticsScreen} />
            <Stack.Screen name="AdvancedSearch" component={AdvancedSearchScreen} />
            <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
            <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
            <Stack.Screen name="LawyerReviews" component={LawyerReviewsScreen} />
            <Stack.Screen name="FirmDetail" component={FirmDetailScreen} />
            <Stack.Screen name="LawyerAttachments" component={LawyerAttachmentsScreen} />
            <Stack.Screen name="CaseTracking" component={CaseTrackingScreen} />
            <Stack.Screen name="AddCase" component={AddCaseScreen} />
            <Stack.Screen name="Community" component={CommunityScreen} />
            <Stack.Screen name="CreatePost" component={CreatePostScreen} />
            <Stack.Screen name="PostDetail" component={PostDetailScreen} />
            <Stack.Screen name="Commission" component={CommissionScreen} />
            <Stack.Screen name="CommissionDetail" component={CommissionDetailScreen} />
            <Stack.Screen name="CreateCommission" component={CreateCommissionScreen} />
            <Stack.Screen name="AvailableCommissions" component={AvailableCommissionsScreen} />
            <Stack.Screen name="LawyerBidding" component={LawyerBiddingScreen} />
            <Stack.Screen name="CommissionAgreement" component={CommissionAgreementScreen} />
            <Stack.Screen name="CommissionProgress" component={CommissionProgressScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="UserManual" component={UserManualScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="VerifyResetCode" component={VerifyResetCodeScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
