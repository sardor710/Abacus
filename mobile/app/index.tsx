import { Redirect } from 'expo-router';

export default function Index() {
  // For now, always redirect to auth welcome screen
  return <Redirect href="/(auth)/welcome" />;
}
