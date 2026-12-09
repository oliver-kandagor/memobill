import '../models/account_model.dart';
import '../models/category_model.dart';

/// Pre-seeded Kenyan category taxonomy, default accounts, and financial presets.
abstract final class KenyanDefaults {
  KenyanDefaults._();

  // --- 17 Pre-seeded Expense Categories ---
  static final List<Category> expenseCategories = [
    Category(
      id: 'rent_housing',
      name: 'Rent / Housing',
      type: CategoryType.expense,
      iconName: 'home',
      colorHex: '#1E293B',
      isKenyanDefault: true,
      subcategories: const [
        'House Rent',
        'Mortgage Payment',
        'Estate Service Charge',
        'Home Repairs',
      ],
    ),
    Category(
      id: 'kplc_tokens',
      name: 'KPLC Electricity Tokens',
      type: CategoryType.expense,
      iconName: 'bolt',
      colorHex: '#F59E0B',
      isKenyanDefault: true,
      subcategories: const [
        'Prepaid Tokens',
        'Postpaid Meter Bill',
        'Solar Maintenance',
      ],
    ),
    Category(
      id: 'water_sewerage',
      name: 'Water & Sewerage',
      type: CategoryType.expense,
      iconName: 'water_drop',
      colorHex: '#0284C7',
      isKenyanDefault: true,
      subcategories: const [
        'Nairobi Water / County Bill',
        'Water Bowser / Truck',
        'Drinking Water Refill',
        'Sewage Fee',
      ],
    ),
    Category(
      id: 'mama_mboga_groceries',
      name: 'Mama Mboga & Groceries',
      type: CategoryType.expense,
      iconName: 'shopping_basket',
      colorHex: '#10B981',
      isKenyanDefault: true,
      subcategories: const [
        'Mama Mboga Greens',
        'Butchery / Meat',
        'Supermarket (Naivas/Carrefour)',
        'Wholesale Produce',
      ],
    ),
    Category(
      id: 'nyama_choma_dining',
      name: 'Nyama Choma & Dining',
      type: CategoryType.expense,
      iconName: 'restaurant',
      colorHex: '#EA580C',
      isKenyanDefault: true,
      subcategories: const [
        'Nyama Choma & Grill',
        'Restaurants & Fast Food',
        'Cafes (Java / Artcaffe)',
        'Kibanda Lunch',
        'Drinks & Socializing',
      ],
    ),
    Category(
      id: 'matatu_transport_fuel',
      name: 'Matatu & Transport / Fuel',
      type: CategoryType.expense,
      iconName: 'directions_bus',
      colorHex: '#6366F1',
      isKenyanDefault: true,
      subcategories: const [
        'Matatu Fare',
        'Fuel (Petrol / Diesel)',
        'Uber / Bolt / Little Cab',
        'Boda Boda Fare',
        'Parking & Expressway Toll',
      ],
    ),
    Category(
      id: 'school_fees_education',
      name: 'School Fees & Education',
      type: CategoryType.expense,
      iconName: 'school',
      colorHex: '#8B5CF6',
      isKenyanDefault: true,
      subcategories: const [
        'Term School Fees',
        'Uniforms & Shoes',
        'Textbooks & Stationery',
        'School Lunch & Bus',
        'College / University Tuition',
      ],
    ),
    Category(
      id: 'chama_table_banking',
      name: 'Chama & Table Banking Dues',
      type: CategoryType.expense,
      iconName: 'groups',
      colorHex: '#0D9488',
      isKenyanDefault: true,
      subcategories: const [
        'Monthly Chama Contribution',
        'Merry-go-round Pool',
        'Table Banking Loan Repayment',
        'Welfare Group Fund',
      ],
    ),
    Category(
      id: 'airtime_internet',
      name: 'Airtime & Internet',
      type: CategoryType.expense,
      iconName: 'wifi',
      colorHex: '#06B6D4',
      isKenyanDefault: true,
      subcategories: const [
        'Safaricom Airtime',
        'Airtel Airtime',
        'Mobile Data Bundles',
        'Home Fiber WiFi (Safaricom / Zuku / Faiba)',
      ],
    ),
    Category(
      id: 'health_sha_medical',
      name: 'Health / SHA / Medical',
      type: CategoryType.expense,
      iconName: 'health_and_safety',
      colorHex: '#EF4444',
      isKenyanDefault: true,
      subcategories: const [
        'SHA / NHIF Monthly Premium',
        'Chemist & Pharmacy',
        'Doctor & Clinic Consultation',
        'Dental & Optical Care',
        'Private Medical Insurance',
      ],
    ),
    Category(
      id: 'family_remittances',
      name: 'Family Support & Remittances',
      type: CategoryType.expense,
      iconName: 'volunteer_activism',
      colorHex: '#F43F5E',
      isKenyanDefault: true,
      subcategories: const [
        'Parents Upcountry (Ushago)',
        'Sibling Upkeep & Education',
        'Emergency Family Support',
        'Care Packages',
      ],
    ),
    Category(
      id: 'tithe_harambee_sadaka',
      name: 'Tithe & Harambee / Sadaka',
      type: CategoryType.expense,
      iconName: 'church',
      colorHex: '#D97706',
      isKenyanDefault: true,
      subcategories: const [
        'Church Tithe',
        'Sadaka / Sunday Offering',
        'Medical Harambee',
        'Bereavement / Funeral Support',
        'Wedding Contribution',
      ],
    ),
    Category(
      id: 'shopping_apparel',
      name: 'Shopping & Apparel',
      type: CategoryType.expense,
      iconName: 'checkroom',
      colorHex: '#EC4899',
      isKenyanDefault: true,
      subcategories: const [
        'Clothes & Mitumba',
        'Shoes & Footwear',
        'Bags & Accessories',
        'Electronics & Gadgets',
        'Home Furnishings',
      ],
    ),
    Category(
      id: 'entertainment',
      name: 'Entertainment',
      type: CategoryType.expense,
      iconName: 'sports_esports',
      colorHex: '#A855F7',
      isKenyanDefault: true,
      subcategories: const [
        'Netflix / Showmax / Spotify',
        'DStv / GOtv Subscription',
        'Cinema & Movies',
        'Concerts & Events',
        'Gaming & Hobbies',
      ],
    ),
    Category(
      id: 'personal_care',
      name: 'Personal Care',
      type: CategoryType.expense,
      iconName: 'spa',
      colorHex: '#14B8A6',
      isKenyanDefault: true,
      subcategories: const [
        'Salon & Hairdressing',
        'Kinyozi / Barber Haircut',
        'Cosmetics & Skincare',
        'Toiletries & Hygiene',
        'Gym & Fitness',
      ],
    ),
    Category(
      id: 'loan_fuliza_repayment',
      name: 'Loan / Fuliza Repayment',
      type: CategoryType.expense,
      iconName: 'receipt_long',
      colorHex: '#DC2626',
      isKenyanDefault: true,
      subcategories: const [
        'Fuliza Overdraft Payoff',
        'Hustler Fund Repayment',
        'M-Shwari / Tala / Branch Loan',
        'Bank Loan EMI',
      ],
    ),
    Category(
      id: 'miscellaneous',
      name: 'Miscellaneous',
      type: CategoryType.expense,
      iconName: 'category',
      colorHex: '#94A3B8',
      isKenyanDefault: true,
      subcategories: const [
        'Unplanned Expenses',
        'Tips & Gratitude',
        'Government & Registry Fees',
        'General Miscellaneous',
      ],
    ),
  ];

  // --- 9 Pre-seeded Income Categories ---
  static final List<Category> incomeCategories = [
    Category(
      id: 'salary_net_pay',
      name: 'Salary / Net Pay',
      type: CategoryType.income,
      iconName: 'payments',
      colorHex: '#16A34A',
      isKenyanDefault: true,
      subcategories: const [
        'Net Monthly Salary',
        'Performance Bonus',
        'Overtime Pay',
        'Commuter & Per Diem Allowance',
      ],
    ),
    Category(
      id: 'business_hustle',
      name: 'Business / Hustle / Side Gig',
      type: CategoryType.income,
      iconName: 'storefront',
      colorHex: '#059669',
      isKenyanDefault: true,
      subcategories: const [
        'Retail / Shop Sales',
        'Agribusiness & Farm Produce',
        'Boda / Matatu Fleet Revenue',
        'Wholesale Trade',
        'E-commerce Sales',
      ],
    ),
    Category(
      id: 'sacco_dividends',
      name: 'Sacco Dividends / Interest',
      type: CategoryType.income,
      iconName: 'trending_up',
      colorHex: '#0D9488',
      isKenyanDefault: true,
      subcategories: const [
        'Sacco Interest on Deposits',
        'Sacco Share Dividends',
        'NSE Stock Dividends',
        'Cooperative Rebates',
      ],
    ),
    Category(
      id: 'chama_payout',
      name: 'Chama Payout',
      type: CategoryType.income,
      iconName: 'group_work',
      colorHex: '#7C3AED',
      isKenyanDefault: true,
      subcategories: const [
        'Merry-go-round Lump Sum Pool',
        'Chama Annual Dividend',
        'Table Banking Interest Payout',
      ],
    ),
    Category(
      id: 'remittances_family_gift',
      name: 'Remittances / Family Gift',
      type: CategoryType.income,
      iconName: 'redeem',
      colorHex: '#2563EB',
      isKenyanDefault: true,
      subcategories: const [
        'Diaspora Remittance (Wave/WorldRemit)',
        'Gift from Family Member',
        'Pocket Money / Upkeep Support',
      ],
    ),
    Category(
      id: 'mmf_investment_yield',
      name: 'MMF & Investment Yield',
      type: CategoryType.income,
      iconName: 'savings',
      colorHex: '#0891B2',
      isKenyanDefault: true,
      subcategories: const [
        'Money Market Fund (MMF) Monthly Yield',
        'Treasury Bills Interest',
        'Treasury Bond Coupon',
        'Fixed Deposit Interest',
      ],
    ),
    Category(
      id: 'rental_income',
      name: 'Rental Income',
      type: CategoryType.income,
      iconName: 'apartment',
      colorHex: '#4F46E5',
      isKenyanDefault: true,
      subcategories: const [
        'Residential Unit Rent',
        'Bedsitter / Apartment Rent',
        'Commercial Stall Rent',
        'Land Lease Payment',
      ],
    ),
    Category(
      id: 'freelance_consulting',
      name: 'Freelance / Consulting',
      type: CategoryType.income,
      iconName: 'laptop_mac',
      colorHex: '#6366F1',
      isKenyanDefault: true,
      subcategories: const [
        'Software & Tech Consulting',
        'Design & Creative Writing',
        'Professional Advisory',
        'Short-term Contract',
      ],
    ),
    Category(
      id: 'other_income',
      name: 'Other Income',
      type: CategoryType.income,
      iconName: 'add_circle_outline',
      colorHex: '#475569',
      isKenyanDefault: true,
      subcategories: const [
        'Work Travel / Per Diem Claim Refund',
        'Security Deposit Return',
        'Tax Refund (KRA)',
        'One-off Grants & Awards',
        'General Miscellaneous Cash',
      ],
    ),
  ];

  /// Combined catalog of all 26 default categories.
  static List<Category> get allCategories => [
        ...expenseCategories,
        ...incomeCategories,
      ];

  // --- 4 Pre-seeded Default Accounts ---
  static List<Account> get defaultAccounts => [
        Account(
          id: 'account_mpesa_default',
          name: 'M-Pesa',
          type: AccountType.mpesa,
          balance: 0.0,
          currency: 'KES',
          institution: 'Safaricom M-Pesa',
          accountNumberMask: '+254 7•• ••• •••',
          fulizaOverdraftLimit: 10000.0,
          fulizaUsed: 0.0,
          colorHex: '#00A651',
          iconName: 'phone_android',
        ),
        Account(
          id: 'account_bank_default',
          name: 'Equity Bank',
          type: AccountType.bank,
          balance: 0.0,
          currency: 'KES',
          institution: 'Equity Bank Kenya',
          accountNumberMask: '•••• 4321',
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#A8201A',
          iconName: 'account_balance',
        ),
        Account(
          id: 'account_cash_default',
          name: 'Cash in Wallet',
          type: AccountType.cash,
          balance: 0.0,
          currency: 'KES',
          institution: null,
          accountNumberMask: null,
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#16A34A',
          iconName: 'payments',
        ),
        Account(
          id: 'account_sacco_default',
          name: 'Stima Sacco',
          type: AccountType.sacco,
          balance: 0.0,
          currency: 'KES',
          institution: 'Stima DT Sacco',
          accountNumberMask: '•••• 8765',
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#0D9488',
          iconName: 'shield',
        ),
      ];

  /// Top 3 initial accounts seeded on Free Tier to respect the 3-account limit.
  static List<Account> get initialFreeAccounts =>
      defaultAccounts.take(3).toList();

  // --- Subcategory Metadata Map ---
  static const Map<String, List<String>> categorySubcategories = {
    'rent_housing': [
      'House Rent',
      'Mortgage Payment',
      'Estate Service Charge',
      'Home Repairs'
    ],
    'kplc_tokens': [
      'Prepaid Tokens',
      'Postpaid Meter Bill',
      'Solar Maintenance'
    ],
    'water_sewerage': [
      'Nairobi Water / County Bill',
      'Water Bowser / Truck',
      'Drinking Water Refill',
      'Sewage Fee'
    ],
    'mama_mboga_groceries': [
      'Mama Mboga Greens',
      'Butchery / Meat',
      'Supermarket (Naivas/Carrefour)',
      'Wholesale Produce'
    ],
    'nyama_choma_dining': [
      'Nyama Choma & Grill',
      'Restaurants & Fast Food',
      'Cafes (Java / Artcaffe)',
      'Kibanda Lunch',
      'Drinks & Socializing'
    ],
    'matatu_transport_fuel': [
      'Matatu Fare',
      'Fuel (Petrol / Diesel)',
      'Uber / Bolt / Little Cab',
      'Boda Boda Fare',
      'Parking & Expressway Toll'
    ],
    'school_fees_education': [
      'Term School Fees',
      'Uniforms & Shoes',
      'Textbooks & Stationery',
      'School Lunch & Bus',
      'College / University Tuition'
    ],
    'chama_table_banking': [
      'Monthly Chama Contribution',
      'Merry-go-round Pool',
      'Table Banking Loan Repayment',
      'Welfare Group Fund'
    ],
    'airtime_internet': [
      'Safaricom Airtime',
      'Airtel Airtime',
      'Mobile Data Bundles',
      'Home Fiber WiFi (Safaricom / Zuku / Faiba)'
    ],
    'health_sha_medical': [
      'SHA / NHIF Monthly Premium',
      'Chemist & Pharmacy',
      'Doctor & Clinic Consultation',
      'Dental & Optical Care',
      'Private Medical Insurance'
    ],
    'family_remittances': [
      'Parents Upcountry (Ushago)',
      'Sibling Upkeep & Education',
      'Emergency Family Support',
      'Care Packages'
    ],
    'tithe_harambee_sadaka': [
      'Church Tithe',
      'Sadaka / Sunday Offering',
      'Medical Harambee',
      'Bereavement / Funeral Support',
      'Wedding Contribution'
    ],
    'shopping_apparel': [
      'Clothes & Mitumba',
      'Shoes & Footwear',
      'Bags & Accessories',
      'Electronics & Gadgets',
      'Home Furnishings'
    ],
    'entertainment': [
      'Netflix / Showmax / Spotify',
      'DStv / GOtv Subscription',
      'Cinema & Movies',
      'Concerts & Events',
      'Gaming & Hobbies'
    ],
    'personal_care': [
      'Salon & Hairdressing',
      'Kinyozi / Barber Haircut',
      'Cosmetics & Skincare',
      'Toiletries & Hygiene',
      'Gym & Fitness'
    ],
    'loan_fuliza_repayment': [
      'Fuliza Overdraft Payoff',
      'Hustler Fund Repayment',
      'M-Shwari / Tala / Branch Loan',
      'Bank Loan EMI'
    ],
    'miscellaneous': [
      'Unplanned Expenses',
      'Tips & Gratitude',
      'Government & Registry Fees',
      'General Miscellaneous'
    ],
    'salary_net_pay': [
      'Net Monthly Salary',
      'Performance Bonus',
      'Overtime Pay',
      'Commuter & Per Diem Allowance'
    ],
    'business_hustle': [
      'Retail / Shop Sales',
      'Agribusiness & Farm Produce',
      'Boda / Matatu Fleet Revenue',
      'Wholesale Trade',
      'E-commerce Sales'
    ],
    'sacco_dividends': [
      'Sacco Interest on Deposits',
      'Sacco Share Dividends',
      'NSE Stock Dividends',
      'Cooperative Rebates'
    ],
    'chama_payout': [
      'Merry-go-round Lump Sum Pool',
      'Chama Annual Dividend',
      'Table Banking Interest Payout'
    ],
    'remittances_family_gift': [
      'Diaspora Remittance (Wave/WorldRemit)',
      'Gift from Family Member',
      'Pocket Money / Upkeep Support'
    ],
    'mmf_investment_yield': [
      'Money Market Fund (MMF) Monthly Yield',
      'Treasury Bills Interest',
      'Treasury Bond Coupon',
      'Fixed Deposit Interest'
    ],
    'rental_income': [
      'Residential Unit Rent',
      'Bedsitter / Apartment Rent',
      'Commercial Stall Rent',
      'Land Lease Payment'
    ],
    'freelance_consulting': [
      'Software & Tech Consulting',
      'Design & Creative Writing',
      'Professional Advisory',
      'Short-term Contract'
    ],
    'other_income': [
      'Work Travel / Per Diem Claim Refund',
      'Security Deposit Return',
      'Tax Refund (KRA)',
      'One-off Grants & Awards',
      'General Miscellaneous Cash'
    ],
  };

  // --- Keyword Search & Matching Index ---
  static const Map<String, List<String>> categoryKeywords = {
    'rent_housing': [
      'rent',
      'landlord',
      'caretaker',
      'mortgage',
      'service charge',
      'house',
      'plumber'
    ],
    'kplc_tokens': [
      'kplc',
      'tokens',
      'electricity',
      'stima',
      'power',
      '888880',
      '888888'
    ],
    'water_sewerage': [
      'water',
      'maji',
      'nairobi water',
      'bowser',
      'refill',
      'sewerage',
      'meter'
    ],
    'mama_mboga_groceries': [
      'mama mboga',
      'groceries',
      'naivas',
      'quickmart',
      'carrefour',
      'sukuma',
      'meat',
      'butchery',
      'supermarket',
      'vegetables'
    ],
    'nyama_choma_dining': [
      'nyama choma',
      'choma',
      'java',
      'artcaffe',
      'kibanda',
      'kfc',
      'restaurant',
      'lunch',
      'dinner',
      'drinks',
      'bar'
    ],
    'matatu_transport_fuel': [
      'matatu',
      'fare',
      'uber',
      'bolt',
      'little',
      'fuel',
      'petrol',
      'diesel',
      'total',
      'shell',
      'expressway',
      'toll',
      'boda',
      'bus'
    ],
    'school_fees_education': [
      'school fees',
      'tuition',
      'term',
      'uniform',
      'textbooks',
      'exam',
      'college',
      'university',
      'helb'
    ],
    'chama_table_banking': [
      'chama',
      'table banking',
      'merry-go-round',
      'welfare',
      'contribution',
      'dues',
      'group savings'
    ],
    'airtime_internet': [
      'airtime',
      'bundles',
      'safaricom',
      'airtel',
      'wifi',
      'home fiber',
      'zuku',
      'faiba',
      'internet',
      'data'
    ],
    'health_sha_medical': [
      'sha',
      'nhif',
      'hospital',
      'clinic',
      'pharmacy',
      'chemist',
      'medicine',
      'doctor',
      'consultation'
    ],
    'family_remittances': [
      'send money',
      'family',
      'parents',
      'upcountry',
      'ushago',
      'remittance',
      'support',
      'sister',
      'brother'
    ],
    'tithe_harambee_sadaka': [
      'tithe',
      'offering',
      'sadaka',
      'church',
      'mosque',
      'harambee',
      'fundraiser',
      'contribution',
      'condolence'
    ],
    'shopping_apparel': [
      'shopping',
      'clothes',
      'mitumba',
      'shoes',
      'apparel',
      'outfit',
      'boutique',
      'accessories'
    ],
    'entertainment': [
      'entertainment',
      'netflix',
      'showmax',
      'spotify',
      'dstv',
      'gotv',
      'movies',
      'concert',
      'event',
      'gaming'
    ],
    'personal_care': [
      'salon',
      'kinyozi',
      'barber',
      'haircut',
      'cosmetics',
      'toiletries',
      'gym',
      'spa',
      'grooming'
    ],
    'loan_fuliza_repayment': [
      'fuliza',
      'hustler fund',
      'loan',
      'tala',
      'branch',
      'm-shwari',
      'repayment',
      'debt',
      'interest',
      'emi'
    ],
    'miscellaneous': [
      'misc',
      'other',
      'miscellaneous',
      'tip',
      'general'
    ],
    'salary_net_pay': [
      'salary',
      'net pay',
      'payroll',
      'wages',
      'bonus',
      'allowance',
      'employment'
    ],
    'business_hustle': [
      'business',
      'hustle',
      'side gig',
      'biashara',
      'shop',
      'sales',
      'farming',
      'produce',
      'trade'
    ],
    'sacco_dividends': [
      'sacco dividend',
      'stima sacco',
      'dividends',
      'rebates',
      'interest on deposits',
      'shares',
      'harambee'
    ],
    'chama_payout': [
      'chama payout',
      'merry-go-round',
      'pool payout',
      'chama dividend'
    ],
    'remittances_family_gift': [
      'remittance',
      'diaspora',
      'wave',
      'worldremit',
      'western union',
      'gift',
      'family support',
      'upkeep'
    ],
    'mmf_investment_yield': [
      'mmf',
      'yield',
      'money market',
      'treasury bills',
      't-bills',
      'bonds',
      'coupon',
      'interest',
      'cic',
      'sanlam',
      'britam'
    ],
    'rental_income': [
      'rental income',
      'rent received',
      'tenant',
      'apartment',
      'bedsitter',
      'stall',
      'lease'
    ],
    'freelance_consulting': [
      'freelance',
      'consulting',
      'contract',
      'advisory',
      'client payment',
      'gig',
      'upwork',
      'fiverr'
    ],
    'other_income': [
      'other income',
      'cash',
      'refund',
      'claim',
      'grant',
      'reimbursement',
      'kra'
    ],
  };

  // --- Kenyan Financial Institution Presets for UI Pickers ---
  static const List<String> presetBanks = [
    'KCB Bank Kenya',
    'Equity Bank Kenya',
    'Co-operative Bank of Kenya',
    'NCBA Bank',
    'Absa Bank Kenya',
    'Stanbic Bank Kenya',
    'Standard Chartered Kenya',
    'Diamond Trust Bank (DTB)',
    'Family Bank',
    'I&M Bank',
  ];

  static const List<String> presetSaccos = [
    'Stima DT Sacco',
    'Harambee Sacco',
    'Kenya Police Sacco',
    'Safaricom Sacco',
    'Sheria Sacco',
    'Mwalimu National Sacco',
    'Hazina Sacco',
    'Bandari Sacco',
  ];

  static const List<String> presetMMFs = [
    'CIC Money Market Fund',
    'Sanlam Money Market Fund',
    'Britam Money Market Fund',
    'NCBA Money Market Fund',
    'Stanbic Money Market Fund',
    'Cytonn MMF',
    'Genghis Capital Hela MMF',
  ];

  /// Resolves a category by [id], falling back gracefully to 'miscellaneous' (for expenses)
  /// or 'other_income' (for income) to prevent lookup exceptions.
  static Category getCategoryById(String id) {
    for (final cat in allCategories) {
      if (cat.id == id) return cat;
    }
    return expenseCategories.last; // Fallback to miscellaneous
  }

  /// Automatically matches a vendor or transaction query string to a default Category.
  static Category? findCategoryByKeyword(String query) {
    final lower = query.toLowerCase().trim();
    String? bestCategoryId;
    int longestMatchLength = 0;

    for (final entry in categoryKeywords.entries) {
      for (final keyword in entry.value) {
        final kwLower = keyword.toLowerCase();
        if (lower.contains(kwLower) && kwLower.length > longestMatchLength) {
          longestMatchLength = kwLower.length;
          bestCategoryId = entry.key;
        }
      }
    }
    return bestCategoryId != null ? getCategoryById(bestCategoryId) : null;
  }
}
