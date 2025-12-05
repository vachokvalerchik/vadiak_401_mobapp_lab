import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Vibration, Platform } from 'react-native';

export default function App() {
  const [workMinutes, setWorkMinutes] = useState('25'); // хвилини роботи
  const [breakMinutes, setBreakMinutes] = useState('5'); // хвилини перерви
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkTime, setIsWorkTime] = useState(true);
  const intervalRef = useRef(null);

  const workTimeSeconds = parseInt(workMinutes) || 25;
  const breakTimeSeconds = parseInt(breakMinutes) || 5;

  // Функція вібрації
  const vibrate = () => {
    if (Platform.OS === 'ios') {
      // iOS – короткі сигнали
      Vibration.vibrate([500, 500, 500]);
    } else {
      // Android – тривала вібрація
      Vibration.vibrate(1000);
    }
  };

  // Основний таймер
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          vibrate(); // <-- виклик вібрації при завершенні таймера
          setIsWorkTime(prevWork => {
            const nextWork = !prevWork;
            setSecondsLeft((nextWork ? workTimeSeconds : breakTimeSeconds) * 60);
            return nextWork;
          });
          return prev;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isRunning, workTimeSeconds, breakTimeSeconds]);

  // Формат часу мм:сс
  const formatTime = seconds => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
  };

  // Скидання таймера
  const resetTimer = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setSecondsLeft((isWorkTime ? workTimeSeconds : breakTimeSeconds) * 60);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isWorkTime ? 'Work Time' : 'Break Time'}</Text>
      <Text style={styles.timer}>{formatTime(secondsLeft)}</Text>

      <View style={styles.buttonRow}>
        <Button
          title={isRunning ? "Pause" : "Start"}
          onPress={() => setIsRunning(!isRunning)}
        />
        <Button title="Reset" onPress={resetTimer} color="#f44336" />
      </View>

      <View style={styles.inputRow}>
        <Text>Work Minutes:</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={workMinutes}
          onChangeText={text => setWorkMinutes(text)}
        />
      </View>

      <View style={styles.inputRow}>
        <Text>Break Minutes:</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={breakMinutes}
          onChangeText={text => setBreakMinutes(text)}
        />
      </View>
    </View>
  );
}

// Стилі
const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', alignItems:'center', padding:20 },
  title: { fontSize:30, marginBottom:20 },
  timer: { fontSize:60, marginBottom:20 },
  buttonRow: { flexDirection:'row', marginBottom:20, justifyContent:'space-around', width:'60%' },
  inputRow: { flexDirection:'row', alignItems:'center', marginBottom:10 },
  input: { borderWidth:1, borderColor:'#ccc', marginLeft:10, padding:5, width:50, textAlign:'center' },
});
