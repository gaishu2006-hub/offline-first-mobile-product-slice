import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { syncRecords } from './api';

const STORAGE_KEY = '@offline_field_records_v1';
const SEED_RECORDS = [
  { id: 'FR-001', title: 'Campus survey', notes: 'Seed record', updatedAt: '2026-08-01T09:30:00Z', syncState: 'synced', version: 1, serverVersion: 1, serverTitle: 'Campus survey' },
  { id: 'FR-002', title: 'Library inspection', notes: 'Seed record', updatedAt: '2026-08-02T11:15:00Z', syncState: 'pending', version: 2, serverVersion: 1, serverTitle: 'Library inspection' },
  { id: 'FR-003', title: 'Lab inventory', notes: 'Seed record', updatedAt: '2026-08-02T11:18:00Z', syncState: 'conflict', version: 3, serverVersion: 2, serverTitle: 'Lab inventory - server copy' }
];

const COLORS = { ink: '#182235', muted: '#667085', line: '#E5EAF1', blue: '#2563EB', pale: '#EFF6FF', green: '#15803D', amber: '#B45309', red: '#B42318', bg: '#F7F9FC', white: '#FFFFFF' };

function statusLabel(state) {
  return ({ synced: 'Synced', pending: 'Pending', syncing: 'Syncing', conflict: 'Conflict', failed: 'Failed' })[state] || 'Pending';
}
function statusColor(state) {
  return ({ synced: COLORS.green, pending: COLORS.amber, syncing: COLORS.blue, conflict: COLORS.red, failed: COLORS.red })[state] || COLORS.muted;
}
function makeId() {
  return `FR-${Date.now().toString().slice(-6)}`;
}

export default function App() {
  const [records, setRecords] = useState([]);
  const [screen, setScreen] = useState('records');
  const [online, setOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const mounted = useRef(true);

  const persist = useCallback(async (next) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (mounted.current) setRecords(next);
  }, []);

  useEffect(() => {
    mounted.current = true;
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : SEED_RECORDS;
        if (!Array.isArray(parsed)) throw new Error('Saved records have an invalid format.');
        setRecords(parsed);
        if (!saved) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } catch (e) {
        setStorageError(e.message || 'Could not load saved records.');
      } finally {
        setLoading(false);
      }
    })();
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      setOnline(connected);
    });
    return () => { mounted.current = false; unsubscribe(); };
  }, []);

  const pendingCount = useMemo(() => records.filter(r => ['pending', 'failed'].includes(r.syncState)).length, [records]);
  const conflictCount = useMemo(() => records.filter(r => r.syncState === 'conflict').length, [records]);

  const addRecord = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) { Alert.alert('Title required', 'Enter a title before saving.'); return; }
    const now = new Date().toISOString();
    const record = { id: makeId(), title: cleanTitle, notes: notes.trim(), updatedAt: now, syncState: 'pending', version: 1, serverVersion: 0, serverTitle: '' };
    try {
      await persist([record, ...records]);
      setTitle(''); setNotes(''); setNotice('Saved on this device. It will sync when a connection is available.');
      setScreen('records');
    } catch (e) { Alert.alert('Save failed', e.message || 'Your record could not be saved.'); }
  };

  const editRecord = async (record, nextTitle, nextNotes) => {
    const updated = records.map(r => r.id === record.id ? {
      ...r, title: nextTitle.trim(), notes: nextNotes.trim(), updatedAt: new Date().toISOString(),
      version: (r.version || 0) + 1, syncState: r.syncState === 'conflict' ? 'conflict' : 'pending'
    } : r);
    await persist(updated);
    setNotice('Changes saved locally.');
    setScreen('records');
  };

  const runSync = async () => {
    if (!online) { setNotice('You are offline. Records remain safely stored on this device.'); return; }
    if (busy) return;

    const pendingRecords = records.filter(r => ['pending', 'failed'].includes(r.syncState));
    if (pendingRecords.length === 0) {
      setNotice('No pending records to synchronize. Resolve any conflicts separately.');
      return;
    }

    setBusy(true);
    setNotice('Sending records to the backend…');
    try {
      const result = await syncRecords(pendingRecords);
      if (!result || result.success !== true) {
        throw new Error('The backend did not confirm synchronization.');
      }

      const sentById = new Map(pendingRecords.map(record => [record.id, record]));
      const next = records.map(record => {
        const sent = sentById.get(record.id);
        if (
          sent &&
          record.version === sent.version &&
          record.title === sent.title &&
          record.updatedAt === sent.updatedAt
        ) {
          return {
            ...record,
            syncState: 'synced',
            serverVersion: record.version,
            serverTitle: record.title
          };
        }
        return record;
      });

      await persist(next);
      setNotice(`Backend confirmed ${Number(result.syncedCount) || pendingRecords.length} record(s).`);
    } catch (error) {
      console.log('Synchronization error:', error);
      const sentById = new Map(pendingRecords.map(record => [record.id, record]));
      const failed = records.map(record => {
        const sent = sentById.get(record.id);
        if (
          sent &&
          record.version === sent.version &&
          record.title === sent.title &&
          record.updatedAt === sent.updatedAt
        ) {
          return { ...record, syncState: 'failed' };
        }
        return record;
      });
      await persist(failed);
      setNotice(`Sync failed: ${error.message || 'Network error'}. Your records remain saved locally. Retry when the backend is available.`);
    } finally {
      setBusy(false);
    }
  };

  const resolveConflict = async (record, choice) => {
    const next = records.map(r => {
      if (r.id !== record.id) return r;
      if (choice === 'server') return { ...r, title: r.serverTitle || r.title, version: r.serverVersion || r.version, syncState: 'synced', updatedAt: new Date().toISOString() };
      return { ...r, syncState: 'pending', version: Math.max(r.version || 0, r.serverVersion || 0) + 1, updatedAt: new Date().toISOString() };
    });
    await persist(next);
    setSelectedId(null);
    setNotice(choice === 'server' ? 'Server copy selected.' : 'Your local copy kept and queued for sync.');
  };

  const deleteRecord = (record) => Alert.alert('Delete record?', 'This removes the record from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await persist(records.filter(r => r.id !== record.id)); setNotice('Record deleted locally.'); }
      catch (e) { Alert.alert('Delete failed', e.message || 'Please try again.'); }
    }}
  ]);

  const startEdit = (record) => { setSelectedId(record.id); setTitle(record.title); setNotes(record.notes || ''); setScreen('edit'); };
  const selected = records.find(r => r.id === selectedId);

  const Header = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.brand}>FIELD NOTES</Text>
        <Text style={styles.heading}>Offline Field Records</Text>
      </View>
      <View style={[styles.connection, { backgroundColor: online ? '#DCFCE7' : '#FEF3C7' }]}>
        <View style={[styles.dot, { backgroundColor: online ? COLORS.green : COLORS.amber }]} />
        <Text style={{ color: online ? COLORS.green : COLORS.amber, fontWeight: '700' }}>{online ? 'Online' : 'Offline'}</Text>
      </View>
    </View>
  );

  const Nav = () => (
    <View style={styles.nav}>
      {[['records', 'Records'], ['add', 'Add'], ['sync', 'Sync']].map(([key, label]) => (
        <Pressable key={key} onPress={() => { setNotice(''); setScreen(key); }} style={[styles.navItem, screen === key && styles.navActive]}>
          <Text style={[styles.navText, screen === key && styles.navTextActive]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );

  const RecordCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.recordId}>{item.id}</Text>
        <Text style={[styles.status, { color: statusColor(item.syncState) }]}>{statusLabel(item.syncState)}</Text>
      </View>
      <Text style={styles.recordTitle}>{item.title}</Text>
      {!!item.notes && <Text style={styles.notes} numberOfLines={2}>{item.notes}</Text>}
      <Text style={styles.date}>Updated {new Date(item.updatedAt).toLocaleString()}</Text>
      <View style={styles.actions}>
        <Pressable style={styles.smallButton} onPress={() => startEdit(item)}><Text style={styles.smallButtonText}>Edit</Text></Pressable>
        {item.syncState === 'conflict' && <Pressable style={styles.smallButton} onPress={() => { setSelectedId(item.id); setScreen('sync'); }}><Text style={styles.smallButtonText}>Resolve</Text></Pressable>}
        <Pressable style={[styles.smallButton, styles.deleteButton]} onPress={() => deleteRecord(item)}><Text style={[styles.smallButtonText, { color: COLORS.red }]}>Delete</Text></Pressable>
      </View>
    </View>
  );

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" color={COLORS.blue}/><Text style={styles.muted}>Loading saved records…</Text></SafeAreaView>;
  if (storageError) return <SafeAreaView style={styles.center}><Text style={styles.errorTitle}>Storage error</Text><Text style={styles.muted}>{storageError}</Text><Pressable style={styles.primary} onPress={() => { setStorageError(''); setRecords(SEED_RECORDS); }}> <Text style={styles.primaryText}>Load sample data</Text></Pressable></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <ExpoStatusBar style="dark" />
      <Header />
      {!online && <View style={styles.offlineBanner}><Text style={styles.offlineText}>Offline mode · New and edited records are saved locally.</Text></View>}
      {!!notice && <Pressable onPress={() => setNotice('')} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text></Pressable>}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {screen === 'records' && <>
            <View style={styles.sectionRow}><View><Text style={styles.sectionTitle}>Your records</Text><Text style={styles.muted}>{records.length} saved on this device</Text></View><Pressable style={styles.primaryCompact} onPress={() => { setTitle(''); setNotes(''); setSelectedId(null); setScreen('add'); }}><Text style={styles.primaryText}>+ Add</Text></Pressable></View>
            {records.length === 0 ? <View style={styles.empty}><Text style={styles.emptyTitle}>No records yet</Text><Text style={styles.muted}>Add your first field record. It will be available offline.</Text></View> : records.map(item => <RecordCard key={item.id} item={item}/>)}
          </>}
          {(screen === 'add' || screen === 'edit') && <>
            <Text style={styles.sectionTitle}>{screen === 'edit' ? 'Edit record' : 'New field record'}</Text>
            <Text style={styles.muted}>Your changes are saved on this device first.</Text>
            <Text style={styles.label}>Title</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Building inspection" style={styles.input} returnKeyType="next" />
            <Text style={styles.label}>Notes</Text>
            <TextInput value={notes} onChangeText={setNotes} placeholder="Add details (optional)" style={[styles.input, styles.textArea]} multiline textAlignVertical="top"/>
            <Pressable style={styles.primary} onPress={() => screen === 'edit' && selected ? editRecord(selected, title, notes) : addRecord()}><Text style={styles.primaryText}>{screen === 'edit' ? 'Save changes' : 'Save record'}</Text></Pressable>
            <Pressable style={styles.cancel} onPress={() => setScreen('records')}><Text style={styles.cancelText}>Cancel</Text></Pressable>
          </>}
          {screen === 'sync' && <>
            <Text style={styles.sectionTitle}>Sync center</Text>
            <Text style={styles.muted}>Review what is waiting to sync and resolve conflicts before retrying.</Text>
            <View style={styles.stats}>
              <View style={styles.stat}><Text style={styles.statNumber}>{pendingCount}</Text><Text style={styles.muted}>Pending</Text></View>
              <View style={styles.stat}><Text style={[styles.statNumber, { color: COLORS.red }]}>{conflictCount}</Text><Text style={styles.muted}>Conflicts</Text></View>
              <View style={styles.stat}><Text style={[styles.statNumber, { color: COLORS.green }]}>{records.filter(r => r.syncState === 'synced').length}</Text><Text style={styles.muted}>Synced</Text></View>
            </View>
            <Pressable disabled={busy || !online} style={[styles.primary, (busy || !online) && styles.disabled]} onPress={runSync}>
              {busy ? <ActivityIndicator color="white"/> : <Text style={styles.primaryText}>{online ? 'Retry pending sync' : 'Waiting for connection'}</Text>}
            </Pressable>
            {!online && <Text style={styles.helper}>Connect to the internet to retry. No local data will be removed.</Text>}
            {records.filter(r => r.syncState === 'conflict').map(r => <View key={r.id} style={styles.conflictCard}>
              <Text style={styles.recordTitle}>Conflict · {r.id}</Text>
              <Text style={styles.label}>Your device</Text><Text style={styles.notes}>{r.title}</Text>
              <Text style={styles.label}>Server copy</Text><Text style={styles.notes}>{r.serverTitle || 'No server copy supplied'}</Text>
              <View style={styles.actions}>
                <Pressable style={styles.smallButton} onPress={() => resolveConflict(r, 'local')}><Text style={styles.smallButtonText}>Keep my copy</Text></Pressable>
                <Pressable style={styles.smallButton} onPress={() => resolveConflict(r, 'server')}><Text style={styles.smallButtonText}>Use server copy</Text></Pressable>
              </View>
            </View>)}
            {records.length === 0 && <View style={styles.empty}><Text style={styles.emptyTitle}>Nothing to sync</Text><Text style={styles.muted}>Records you create will appear here.</Text></View>}
            <Text style={styles.helper}>Pending records are sent to the configured REST API. If a request fails, records remain on this device and can be retried. Conflict records require a separate server-side conflict workflow.</Text>
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
      <Nav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:COLORS.bg}, flex:{flex:1}, center:{flex:1,alignItems:'center',justifyContent:'center',gap:12,backgroundColor:COLORS.bg,padding:24},
  header:{paddingHorizontal:20,paddingTop:12,paddingBottom:16,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:COLORS.line},
  brand:{fontSize:10,fontWeight:'800',letterSpacing:2,color:COLORS.blue}, heading:{fontSize:20,fontWeight:'800',color:COLORS.ink,marginTop:3},
  connection:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,paddingVertical:7,borderRadius:20},dot:{width:7,height:7,borderRadius:4},
  offlineBanner:{backgroundColor:'#FEF3C7',padding:9,alignItems:'center'},offlineText:{fontSize:12,color:'#92400E',fontWeight:'600'},
  notice:{backgroundColor:COLORS.pale,padding:10,marginHorizontal:16,marginTop:10,borderRadius:9},noticeText:{color:'#1D4ED8',fontSize:12},
  content:{padding:18,paddingBottom:30},sectionRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:14},
  sectionTitle:{fontSize:22,fontWeight:'800',color:COLORS.ink,marginBottom:5},muted:{fontSize:13,color:COLORS.muted,lineHeight:19},
  card:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:14,padding:15,marginBottom:12},
  cardTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},recordId:{fontSize:11,color:COLORS.muted,fontWeight:'700'},status:{fontSize:12,fontWeight:'800'},
  recordTitle:{fontSize:16,fontWeight:'700',color:COLORS.ink,marginTop:8},notes:{fontSize:13,color:COLORS.muted,marginTop:5,lineHeight:19},date:{fontSize:11,color:'#98A2B3',marginTop:9},
  actions:{flexDirection:'row',gap:8,marginTop:12,flexWrap:'wrap'},smallButton:{borderWidth:1,borderColor:COLORS.line,borderRadius:8,paddingHorizontal:12,paddingVertical:8},smallButtonText:{fontSize:12,color:COLORS.blue,fontWeight:'700'},
  deleteButton:{marginLeft:'auto'},primary:{backgroundColor:COLORS.blue,borderRadius:10,padding:14,alignItems:'center',marginTop:18},primaryCompact:{backgroundColor:COLORS.blue,borderRadius:9,paddingHorizontal:14,paddingVertical:10},
  primaryText:{color:'white',fontWeight:'800',fontSize:14},cancel:{alignItems:'center',padding:14},cancelText:{color:COLORS.muted,fontWeight:'700'},
  empty:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:14,padding:24,alignItems:'center',marginTop:10},emptyTitle:{fontSize:16,fontWeight:'800',color:COLORS.ink,marginBottom:6},
  label:{fontSize:13,fontWeight:'700',color:COLORS.ink,marginTop:18,marginBottom:7},input:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:10,padding:13,fontSize:15,color:COLORS.ink},
  textArea:{minHeight:120},stats:{flexDirection:'row',gap:10,marginTop:18,marginBottom:6},stat:{flex:1,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:12,padding:14,alignItems:'center'},
  statNumber:{fontSize:24,fontWeight:'800',color:COLORS.ink,marginBottom:3},disabled:{opacity:0.55},helper:{fontSize:12,color:COLORS.muted,lineHeight:18,marginTop:14},
  conflictCard:{backgroundColor:'#FFF7F7',borderColor:'#FECACA',borderWidth:1,borderRadius:12,padding:14,marginTop:14},errorTitle:{fontSize:20,fontWeight:'800',color:COLORS.red},
  nav:{flexDirection:'row',backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.line,paddingHorizontal:8,paddingTop:8,paddingBottom:Platform.OS==='android'?12:8},
  navItem:{flex:1,alignItems:'center',padding:11,borderRadius:9},navActive:{backgroundColor:COLORS.pale},navText:{fontSize:13,color:COLORS.muted,fontWeight:'700'},navTextActive:{color:COLORS.blue}
});
