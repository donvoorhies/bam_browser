import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal, FlatList,
  StyleSheet, BackHandler,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Turn what the user typed into a URL, or a search if it doesn't look like one
const toUrl = input => {
  const text = input.trim();
  if (!text) return null;
  if (/^https?:\/\//i.test(text)) return text;
  if (!/\s/.test(text) && text.includes('.')) return `https://${text}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(text)}`;
};

const NavButton = ({ label, onPress, disabled }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    style={[styles.navButton, disabled && styles.disabled]}>
    <Text>{label}</Text>
  </TouchableOpacity>
);

const MobileBrowser = () => {
  const webViewRef = useRef(null);
  const isEditing = useRef(false);
  const [address, setAddress] = useState('');
  const [startUrl, setStartUrl] = useState(null);
  const [nav, setNav] = useState({ canGoBack: false, canGoForward: false, loading: false });
  const [history, setHistory] = useState([]);
  const [historyVisible, setHistoryVisible] = useState(false);

  const open = input => {
    const target = toUrl(input);
    if (!target) return;
    setAddress(target);
    setHistoryVisible(false);
    if (startUrl) {
      // Works even if the target is the same as an earlier one
      webViewRef.current?.injectJavaScript(
        `window.location.href = ${JSON.stringify(target)}; true;`
      );
    } else {
      setStartUrl(target);
    }
  };

  const handleNavigation = state => {
    setNav(state);
    if (!isEditing.current) setAddress(state.url);
    if (!state.loading && /^https?:/i.test(state.url)) {
      // Newest first, without duplicates
      setHistory(prev => [
        { url: state.url, title: state.title },
        ...prev.filter(item => item.url !== state.url),
      ]);
    }
  };

  // Android hardware back button goes back a page instead of closing the app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!nav.canGoBack) return false;
      webViewRef.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, [nav.canGoBack]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <View style={styles.addressBar}>
          <TextInput
            style={styles.input}
            placeholder="Search or enter address"
            value={address}
            onChangeText={setAddress}
            onFocus={() => (isEditing.current = true)}
            onBlur={() => (isEditing.current = false)}
            onSubmitEditing={() => open(address)}
            autoCorrect={false}
            autoCapitalize="none"
            keyboardType="web-search"
            returnKeyType="go"
            selectTextOnFocus
          />
          <TouchableOpacity style={styles.primary} onPress={() => open(address)}>
            <Text style={styles.primaryText}>Go</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toolbar}>
          <NavButton label="Back" disabled={!nav.canGoBack}
            onPress={() => webViewRef.current?.goBack()} />
          <NavButton label="Forward" disabled={!nav.canGoForward}
            onPress={() => webViewRef.current?.goForward()} />
          <NavButton label="History" onPress={() => setHistoryVisible(true)} />
          <NavButton label={nav.loading ? 'Stop' : 'Refresh'} disabled={!startUrl}
            onPress={() => nav.loading
              ? webViewRef.current?.stopLoading()
              : webViewRef.current?.reload()} />
        </View>

        {startUrl && (
          <WebView
            ref={webViewRef}
            source={{ uri: startUrl }}
            onNavigationStateChange={handleNavigation}
            allowsBackForwardNavigationGestures
          />
        )}

        <Modal
          animationType="slide"
          transparent
          visible={historyVisible}
          onRequestClose={() => setHistoryVisible(false)}>
          <View style={styles.backdrop}>
            <View style={styles.sheet}>
              <FlatList
                data={history}
                keyExtractor={item => item.url}
                ListEmptyComponent={<Text>Pages you visit will appear here.</Text>}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.historyItem} onPress={() => open(item.url)}>
                    <Text numberOfLines={1}>{item.title || item.url}</Text>
                    <Text numberOfLines={1} style={styles.historyUrl}>{item.url}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity style={styles.primary} onPress={() => setHistoryVisible(false)}>
                <Text style={styles.primaryText}>Close history</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  addressBar: { flexDirection: 'row', padding: 10, gap: 6 },
  input: {
    flex: 1, height: 45, paddingHorizontal: 10,
    borderWidth: 1, borderColor: '#ccc', borderRadius: 6,
  },
  primary: {
    height: 45, minWidth: 60, paddingHorizontal: 12, borderRadius: 6,
    backgroundColor: '#1f6fa8', alignItems: 'center', justifyContent: 'center',
  },
  primaryText: { color: '#fff' },
  toolbar: {
    flexDirection: 'row', justifyContent: 'space-around', padding: 5,
    borderBottomWidth: 1, borderBottomColor: '#ccc',
  },
  navButton: {
    minWidth: 70, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#ccc', borderRadius: 6,
  },
  disabled: { opacity: 0.35 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: {
    maxHeight: '75%', padding: 20, backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  historyItem: { paddingVertical: 10 },
  historyUrl: { color: '#1f6fa8', fontSize: 12 },
});

export default MobileBrowser;
