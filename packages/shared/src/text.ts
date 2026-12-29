/** Every word the app shows, in both languages. A missing Marathi line fails the type check. */
const en = {
  'tab.home': 'Home',
  'tab.stock': 'Stock',
  'tab.customers': 'Customers',
  'tab.money': 'Money',

  'signIn.title': 'Sign in',
  'signIn.mobile': 'Mobile number',
  'signIn.password': 'Password',
  'signIn.showPassword': 'Show',
  'signIn.hidePassword': 'Hide',
  'signIn.submit': 'Sign in',
  'signIn.busy': 'Signing in',
  'signIn.badMobile': 'Enter a 10-digit mobile number',
  'signIn.noPassword': 'Enter your password',
  'signIn.wrong': 'The mobile number or password is not right',
  'signIn.tooMany': 'Too many tries. Wait a few minutes and try again.',
  'signIn.forgot': 'Forgot your password? Ask the shop owner to set a new one.',

  'home.soldToday': 'Sold today',
  'home.nothingSold': 'No bills yet today',
  'home.cash': 'Cash',
  'home.upiCard': 'UPI and card',
  'home.pending': 'Pending',
  'home.customersOwe': 'Customers owe you',
  'home.vendorsOwed': 'You owe vendors',
  'home.runningLow': 'Running low',
  'home.runningLowHint': 'At or below the limit you set',
  'home.addStock': 'Add stock',
  'home.newBill': 'New bill',
  'home.changeShop': 'Change shop, or sign out',

  'account.title': 'Shop and login',
  'account.allShops': 'All shops',
  'account.owner': 'Owner',
  'account.staff': 'Staff',
  'account.signOut': 'Sign out',
  'account.close': 'Close',
  'account.noShop': 'This login is not linked to a shop. Ask the shop owner to add you.',

  'language.switch': 'Change language',

  'state.loading': 'Loading',
  'state.offline': 'No internet connection',
  'state.offlineHint': 'Check the Wi-Fi or mobile data, then try again.',
  'state.failed': 'This could not be loaded',
  'state.failedHint': 'Try again. If it keeps happening, tell the shop owner.',
  'state.retry': 'Try again',
  'state.stale': 'Could not refresh. These numbers may be old.',

  'soon.title': 'Not ready yet',
  'soon.body': 'This screen is being built.',
  'soon.back': 'Back',
} as const;

export type TextKey = keyof typeof en;

const mr: Record<TextKey, string> = {
  'tab.home': 'होम',
  'tab.stock': 'स्टॉक',
  'tab.customers': 'ग्राहक',
  'tab.money': 'पैसे',

  'signIn.title': 'साइन इन करा',
  'signIn.mobile': 'मोबाइल नंबर',
  'signIn.password': 'पासवर्ड',
  'signIn.showPassword': 'दाखवा',
  'signIn.hidePassword': 'लपवा',
  'signIn.submit': 'साइन इन करा',
  'signIn.busy': 'साइन इन होत आहे',
  'signIn.badMobile': '10 अंकी मोबाइल नंबर टाका',
  'signIn.noPassword': 'पासवर्ड टाका',
  'signIn.wrong': 'मोबाइल नंबर किंवा पासवर्ड बरोबर नाही',
  'signIn.tooMany': 'खूप वेळा प्रयत्न झाला. काही मिनिटांनी पुन्हा प्रयत्न करा.',
  'signIn.forgot': 'पासवर्ड विसरलात? दुकान मालकांना नवीन पासवर्ड सेट करायला सांगा.',

  'home.soldToday': 'आजची विक्री',
  'home.nothingSold': 'आज अजून बिल झाले नाही',
  'home.cash': 'रोख',
  'home.upiCard': 'UPI आणि कार्ड',
  'home.pending': 'उधार',
  'home.customersOwe': 'ग्राहकांकडून येणे',
  'home.vendorsOwed': 'विक्रेत्यांना देणे',
  'home.runningLow': 'स्टॉक कमी आहे',
  'home.runningLowHint': 'तुम्ही ठरवलेल्या मर्यादेइतका किंवा कमी',
  'home.addStock': 'स्टॉक जोडा',
  'home.newBill': 'नवीन बिल',
  'home.changeShop': 'दुकान बदला किंवा साइन आउट करा',

  'account.title': 'दुकान आणि लॉगिन',
  'account.allShops': 'सर्व दुकाने',
  'account.owner': 'मालक',
  'account.staff': 'कर्मचारी',
  'account.signOut': 'साइन आउट करा',
  'account.close': 'बंद करा',
  'account.noShop': 'हे लॉगिन कोणत्याही दुकानाशी जोडलेले नाही. दुकान मालकांना तुम्हाला जोडायला सांगा.',

  'language.switch': 'भाषा बदला',

  'state.loading': 'लोड होत आहे',
  'state.offline': 'इंटरनेट कनेक्शन नाही',
  'state.offlineHint': 'Wi-Fi किंवा मोबाइल डेटा तपासा आणि पुन्हा प्रयत्न करा.',
  'state.failed': 'माहिती लोड झाली नाही',
  'state.failedHint': 'पुन्हा प्रयत्न करा. असेच होत राहिले तर दुकान मालकांना सांगा.',
  'state.retry': 'पुन्हा प्रयत्न करा',
  'state.stale': 'रिफ्रेश झाले नाही. हे आकडे जुने असू शकतात.',

  'soon.title': 'अजून तयार नाही',
  'soon.body': 'ही स्क्रीन तयार होत आहे.',
  'soon.back': 'मागे',
};

export type Language = 'en' | 'mr';

const words: Record<Language, Record<TextKey, string>> = { en, mr };

export function getText(language: Language, key: TextKey): string {
  return words[language][key];
}

type Counted = 'customers' | 'vendors' | 'items';

/** "1 customer", "14 customers", "14 ग्राहक" */
export function countOf(language: Language, count: number, what: Counted): string {
  const forms: Record<Language, Record<Counted, [one: string, many: string]>> = {
    en: { customers: ['customer', 'customers'], vendors: ['vendor', 'vendors'], items: ['item', 'items'] },
    mr: { customers: ['ग्राहक', 'ग्राहक'], vendors: ['विक्रेता', 'विक्रेते'], items: ['वस्तू', 'वस्तू'] },
  };
  return `${count} ${forms[language][what][count === 1 ? 0 : 1]}`;
}
