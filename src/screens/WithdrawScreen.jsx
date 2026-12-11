
import React, {
  useState,
  useEffect,
  useCallback
} from 'react';

import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  AppState
} from 'react-native';

import BackHeader from '../components/BackHeader';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import { appLog } from '../services/appLog';

const CURRENCY_API =
  'https://reapbucks.com/api/v1/currency-format.php';

const WITHDRAW_API =
  'https://reapbucks.com/api/v1/withdrawal-cash.php';

const EXCHANGE_RATE = 86;

const WithdrawScreen = () => {

  const {
    user,
    token,
    loading: authLoading,
    isAuthenticated,
    fetchProfile
  } = useAuth();

  const [amount, setAmount] = useState('');

  const [currency, setCurrency] = useState({
    name: 'inr',
    symbol: '₹',
    locale: 'en-IN',
    divisor: 1
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // API headers
  const getHeaders = useCallback(() => ({
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }), [token]);

  // Currency formatting
  const formatAmount = useCallback((value) => {

    return Number(value || 0).toLocaleString(
      currency.locale,
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }
    );

  }, [currency.locale]);

  // Fetch currency from API
  const getCurrency = useCallback(async () => {

    if (!token || !isAuthenticated) {
      return null;
    }

    try {

      const response = await fetch(
        `${CURRENCY_API}?_t=${Date.now()}`,
        {
          method: 'GET',
          headers: getHeaders()
        }
      );

      const result = await response.json();

      if (
        !response.ok ||
        !result?.status ||
        !result?.data
      ) {
        throw new Error(
          result?.message || 'Unable to fetch currency.'
        );
      }

      const currencyName = String(
        result.data.currency_name || 'inr'
      ).toLowerCase().trim();

      const isUSD = [
        'usd',
        'dollar',
        'doller'
      ].includes(currencyName);

      const nextCurrency = isUSD
        ? {
          name: 'usd',
          symbol: '$',
          locale: 'en-US',
          divisor: 100
        }
        : {
          name: 'inr',
          symbol: '₹',
          locale: 'en-IN',
          divisor: 1
        };

      setCurrency(previous => {

        if (
          previous.name === nextCurrency.name &&
          previous.symbol === nextCurrency.symbol
        ) {
          return previous;
        }

        // Clear old-currency input when currency changes.
        setAmount('');

        return nextCurrency;
      });

      return nextCurrency;

    } catch (error) {

      console.log(
        'Currency API Error:',
        error.message
      );

      return null;
    }

  }, [token, isAuthenticated, getHeaders]);

  // Balance automatically changes when profile or currency changes.
  const balance =
    (Number(user?.balance) || 0) / currency.divisor;

  // Minimum withdrawal
  const minimumWithdraw =
    currency.name === 'usd'
      ? 200 / EXCHANGE_RATE
      : 200;

  // Quick amounts
  const quickAmounts =
    currency.name === 'usd'
      ? [2, 5, 10, 20]
      : [100, 200, 500, 1000];

  // Refresh currency and profile whenever screen gets focus.
  useFocusEffect(
    useCallback(() => {

      if (authLoading || !isAuthenticated || !token) {
        return undefined;
      }

      let active = true;

      const refreshData = async () => {

        if (!active) return;

        await Promise.all([
          getCurrency(),
          fetchProfile()
        ]);
      };

      const initialLoad = async () => {

        setLoading(true);

        try {
          await refreshData();
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      initialLoad();

      // Refresh currency every 10 seconds.
      const currencyInterval = setInterval(() => {
        if (active) {
          getCurrency();
        }
      }, 10000);

      // Refresh balance every 5 seconds.
      const balanceInterval = setInterval(() => {
        if (active) {
          fetchProfile();
        }
      }, 5000);

      // Refresh when app returns to foreground.
      const appStateSubscription =
        AppState.addEventListener(
          'change',
          nextState => {

            if (
              nextState === 'active' &&
              active
            ) {
              getCurrency();
              fetchProfile();
            }
          }
        );

      return () => {

        active = false;

        clearInterval(currencyInterval);
        clearInterval(balanceInterval);

        appStateSubscription.remove();
      };

    }, [
      authLoading,
      isAuthenticated,
      token,
      getCurrency,
      fetchProfile
    ])
  );

  // Submit withdrawal
  const submitWithdrawal = async () => {

    if (submitting) return;

    try {

      setSubmitting(true);

      const response = await fetch(
        WITHDRAW_API,
        {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            amount: amount
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.status) {

        Alert.alert(
          'Withdrawal Failed',
          result.message ||
          'Unable to process withdrawal.'
        );

        return;
      }

      appLog({
        userId: user?.id,
        token,
        activityType: 'payment',
        screenName: 'Withdraw',
        actionName: `UPI withdrawal amount ${amount} ${currency.name}`,
        description: `Your UPI withdrawal request was submitted successfully. Amount: ${currency.symbol}${amount}`
      });

      Alert.alert(
        'Success',
        result.message ||
        'Your UPI withdrawal request was submitted successfully.'
      );

      setAmount('');

      // Immediately refresh latest balance.
      await fetchProfile();

    } catch (error) {

      console.log(
        'Withdrawal Error:',
        error
      );

      Alert.alert(
        'Error',
        'Something went wrong. Please try again.'
      );

    } finally {

      setSubmitting(false);
    }
  };

  // Validate withdrawal
  const handleWithdraw = () => {

    const value = Number(amount);

    if (
      !amount ||
      !Number.isFinite(value) ||
      value <= 0
    ) {

      Alert.alert(
        'Invalid Amount',
        'Please enter a valid withdrawal amount.'
      );

      return;
    }

    if (value < minimumWithdraw) {

      Alert.alert(
        'Invalid Amount',
        `Minimum withdrawal is ${currency.symbol}${formatAmount(minimumWithdraw)}`
      );

      return;
    }

    if (value > balance) {

      Alert.alert(
        'Insufficient Balance',
        'Your withdrawal amount exceeds your available balance.'
      );

      return;
    }

    Alert.alert(
      'Confirm Withdrawal',
      `Withdraw ${currency.symbol}${formatAmount(value)} using UPI?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Confirm',
          onPress: submitWithdrawal
        }
      ]
    );
  };

  // Loading
  if (authLoading || loading) {

    return (
      <View style={styles.loadingContainer}>

        <ActivityIndicator
          size="large"
          color="#6C63FF"
        />

        <Text style={styles.loadingText}>
          Loading withdrawal details...
        </Text>

      </View>
    );
  }

  // Authentication
  if (!isAuthenticated || !token) {

    return (
      <View style={styles.loadingContainer}>

        <Ionicons
          name="lock-closed-outline"
          size={40}
          color="#6C63FF"
        />

        <Text style={styles.loadingText}>
          Please login to withdraw your earnings.
        </Text>

      </View>
    );
  }

  return (

    <View style={styles.container}>

      <BackHeader
        title="Withdraw Cash"
        subtitle="Manage and track your Withdraw Cash"
      />

      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F5F7FB"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.withlauoy}
      >

        {/* Balance Card */}
        <View style={styles.balanceCard}>

          <View style={styles.balanceTop}>

            <View>

              <Text style={styles.balanceLabel}>
                Available Balance
              </Text>

              <Text style={styles.balanceAmount}>
                {currency.symbol}{formatAmount(balance)}
              </Text>

            </View>

            <View style={styles.walletIcon}>

              <Ionicons
                name="wallet-outline"
                size={28}
                color="#FFFFFF"
              />

            </View>

          </View>

          <View style={styles.balanceBottom}>

            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#DCEAFE"
            />

            <Text style={styles.balanceNote}>
              Your earnings are ready to withdraw
            </Text>

          </View>

        </View>

        {/* Amount Section */}
        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Enter Withdrawal Amount
          </Text>

          <View style={styles.amountBox}>

            <Text style={styles.rupee}>
              {currency.symbol}
            </Text>

            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#A0A7B5"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={value => {

                if (/^\d*\.?\d{0,2}$/.test(value)) {
                  setAmount(value);
                }

              }}
              maxLength={10}
            />

            <TouchableOpacity
              onPress={() => {
                setAmount(
                  String(Number(balance.toFixed(2)))
                );
              }}
            >

              <Text style={styles.maxText}>
                MAX
              </Text>

            </TouchableOpacity>

          </View>

          <Text style={styles.helperText}>
            Minimum {currency.symbol}
            {formatAmount(minimumWithdraw)}
            {' '} · Maximum {currency.symbol}
            {formatAmount(balance)}
          </Text>

          <Text style={styles.quickTitle}>
            Quick Select
          </Text>

          <View style={styles.quickAmounts}>

            {quickAmounts.map(item => (

              <TouchableOpacity
                key={item}
                style={[
                  styles.quickButton,
                  amount === String(item) &&
                  styles.quickButtonActive
                ]}
                onPress={() => setAmount(String(item))}
              >

                <Text
                  style={[
                    styles.quickText,
                    amount === String(item) &&
                    styles.quickTextActive
                  ]}
                >
                  {currency.symbol}{item}
                </Text>

              </TouchableOpacity>

            ))}

          </View>

        </View>

        {/* Withdrawal Method */}
        <View style={styles.section}>

          <Text style={styles.sectionTitle}>
            Withdrawal Method
          </Text>

          <View style={[
            styles.methodCard,
            styles.methodActive
          ]}>

            <View style={styles.methodIcon}>

              <Ionicons
                name="phone-portrait-outline"
                size={25}
                color="#7C3AED"
              />

            </View>

            <View style={styles.methodInfo}>

              <Text style={styles.methodName}>
                UPI Transfer
              </Text>

              <Text style={styles.methodDescription}>
                Instant or within a few hours
              </Text>

            </View>

            <Ionicons
              name="checkmark-circle"
              size={23}
              color="#6C63FF"
            />

          </View>

        </View>

        {/* Information */}
        <View style={styles.infoCard}>

          <Ionicons
            name="information-circle-outline"
            size={21}
            color="#6C63FF"
          />

          <View style={{ flex: 1 }}>

            <Text style={styles.infoTitle}>
              Withdrawal Information
            </Text>

            <Text style={styles.infoText}>
              Make sure your UPI ID is added and verified
              before requesting a withdrawal.
            </Text>

          </View>

        </View>

        {/* Withdraw Button */}
        <TouchableOpacity
          style={[
            styles.withdrawButton,
            (
              !amount ||
              submitting ||
              balance <= 0
            ) && styles.buttonDisabled
          ]}
          onPress={handleWithdraw}
          disabled={
            submitting ||
            balance <= 0 ||
            !amount
          }
          activeOpacity={0.85}
        >

          {submitting ? (

            <ActivityIndicator color="#FFFFFF" />

          ) : (

            <>
              <Text style={styles.withdrawButtonText}>
                Withdraw Cash
              </Text>

              <Ionicons
                name="arrow-forward"
                size={20}
                color="#FFFFFF"
              />
            </>

          )}

        </TouchableOpacity>

        <Text style={styles.secureText}>
          <Ionicons
            name="lock-closed"
            size={12}
            color="#8A93A3"
          />
          {' '}Secure and protected transaction
        </Text>

      </ScrollView>

    </View>
  );
};

export default WithdrawScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    // paddingHorizontal: 20,
  },
  withlauoy: {
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    alignItems: "center",
    justifyContent: "center",
    padding: 20
  },

  loadingText: {
    color: "#596579",
    fontSize: 14,
    marginTop: 12,
    textAlign: "center"
  },

  balanceCard: {
    backgroundColor: "#319B7D",
    borderRadius: 20,
    padding: 22,
    marginTop: 12
  },

  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  balanceLabel: {
    color: "#DBEAFE",
    fontSize: 14
  },

  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8
  },

  walletIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF30",
    alignItems: "center",
    justifyContent: "center"
  },

  balanceBottom: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    gap: 7
  },

  balanceNote: {
    color: "#DBEAFE",
    fontSize: 12
  },

  section: {
    marginTop: 25
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#172033",
    marginBottom: 13
  },

  amountBox: {
    height: 70,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E1E7F0",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18
  },

  rupee: {
    fontSize: 27,
    fontWeight: "700",
    color: "#172033"
  },

  amountInput: {
    flex: 1,
    fontSize: 27,
    fontWeight: "700",
    color: "#172033",
    paddingHorizontal: 10
  },

  maxText: {
    color: "#6C63FF",
    fontWeight: "800",
    fontSize: 13
  },

  helperText: {
    fontSize: 12,
    color: "#8993A4",
    marginTop: 9
  },

  quickTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#596579",
    marginTop: 20,
    marginBottom: 12
  },

  quickAmounts: {
    flexDirection: "row",
    gap: 10
  },

  quickButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#E1E7F0"
  },

  quickButtonActive: {
    backgroundColor: "#EFF6FF",
    borderColor: "#6C63FF"
  },

  quickText: {
    color: "#536078",
    fontWeight: "700"
  },

  quickTextActive: {
    color: "#6C63FF"
  },

  methodCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E7EBF2"
  },

  methodActive: {
    borderColor: "#6C63FF",
    backgroundColor: "#F8FAFF"
  },

  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center"
  },

  methodInfo: {
    flex: 1,
    marginLeft: 13
  },

  methodName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#172033"
  },

  methodDescription: {
    fontSize: 12,
    color: "#8993A4",
    marginTop: 5
  },

  infoCard: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#EFF6FF",
    padding: 15,
    borderRadius: 13,
    marginTop: 10
  },

  infoTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#1E40AF"
  },

  infoText: {
    color: "#52647E",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5
  },

  withdrawButton: {
    height: 55,
    borderRadius: 14,
    backgroundColor: "#6C63FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 25
  },

  buttonDisabled: {
    opacity: 0.65
  },

  withdrawButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700"
  },

  secureText: {
    textAlign: "center",
    color: "#8A93A3",
    fontSize: 11,
    marginVertical: 18
  }
});