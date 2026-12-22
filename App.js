import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, LogBox, Modal, ScrollView, StyleSheet, Platform, StatusBar} from 'react-native';
import { WebView } from 'react-native-webview';
import {SafeAreaProvider} from 'react-native-safe-area-context';

LogBox.ignoreAllLogs(); // Ignore all log notifications

const MobileBrowser = () => {
  const [url, setUrl] = useState('');
  const [webPage, setWebPage] = useState('');
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const webViewRef = useRef(null);
  const [history, setHistory] = useState([]);

  const handleGoToUrl = (navigateUrl = url) => {
  // Check if the URL starts with 'http://' or 'https://', prepend 'https://' if not
  if (!navigateUrl.startsWith('http://') && !navigateUrl.startsWith('https://')) {
    navigateUrl = `https://${navigateUrl}`;
  }
  
  setWebPage(navigateUrl);
  setUrl(navigateUrl);
  const newHistory = history.some(item => item.url === navigateUrl) ? history : [...history, { url: navigateUrl, timestamp: new Date().toISOString() }];
  setHistory(newHistory);
  setHistoryModalVisible(false);
};

  const goForward = () => {
    webViewRef.current.goForward();
  };

  const goBack = () => {
    webViewRef.current.goBack();
  };

  const reloadPage = () => {
    webViewRef.current.reload();
  };

  const showHistory = () => {
    setHistoryModalVisible(true);
  };

  return (
  <SafeAreaProvider style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}>
        <TextInput
          style={{ borderWidth: 1, borderColor: '#CCC', borderRadius: 3, padding: 5, height: 45, flex: 1 }}
          placeholder="Enter URL"
          value={url}
          onChangeText={text => setUrl(text)}
          autoCorrect={false}
          autoCapitalize='none'
          onSubmitEditing={() => handleGoToUrl()}
          returnKeyType='send'
        />
        <TouchableOpacity onPress={() => handleGoToUrl()}>
          <Text style={{ borderRadius: 3,width: 60, height: 45, backgroundColor: '#3498db', color: 'white', textAlign: 'center', textAlignVertical: 'center' }}>Go!</Text>
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', padding: 5, borderBottomWidth:1, borderBottomColor:'#ccc', marginBottom: 3  }}>
        <TouchableOpacity onPress={goForward}>
          <Text style={styles.nbutton}>Forward</Text>
		  </TouchableOpacity>
		  <TouchableOpacity onPress={goBack}>
          <Text style={styles.nbutton}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={showHistory}>
          <Text style={styles.nbutton}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={reloadPage}>
          <Text style={styles.nbutton}>Refresh</Text>
        </TouchableOpacity>
      </View>
      {webPage ? (
        <WebView ref={webViewRef} source={{ uri: webPage }} />
      ) : null}
      <Modal
        animationType="slide"
        transparent={true}
        visible={historyModalVisible}
        onRequestClose={() => {
          setHistoryModalVisible(!historyModalVisible);
        }}>
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <ScrollView>
              {history.map((item, index) => (
                <TouchableOpacity key={index} onPress={() => handleGoToUrl(item.url)} style={styles.historyItem}>
                  <Text style={styles.historyItemText}>{item.url}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[styles.button, styles.buttonClose]}
              onPress={() => setHistoryModalVisible(!historyModalVisible)}>
              <Text style={styles.textStyle}>Close History</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
	</SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
button: {
    backgroundColor: '#3498db',
    color: 'white',
    textAlign: 'center',
    padding: 10,
    minWidth: 70,
  },
  nbutton: {
    backgroundColor: '#ffffff',
    color: 'black',
    textAlign: 'center',
	padding: 10,
  minWidth: 70,
	borderRadius: 6,
	borderWidth: 1,
	borderColor: '#ccc',
	shadowColor: "#000",
	shadowOffset: {
	width: 0,
	height: 1,
},
shadowOpacity: 0.22,
shadowRadius:2 ,

elevation: 3,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22
  },
  modalView: {
    margin: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  historyItem: {
    marginBottom: 10,
  },
  historyItemText: {
    color: '#0000ff',
  },
  buttonClose: {
    marginTop: 20,
  },
  textStyle: {
    color: "white",
  }
});

export default MobileBrowser;
