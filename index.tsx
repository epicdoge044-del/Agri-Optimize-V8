/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { Chart } from 'chart.js/auto';
import { GoogleGenAI } from "@google/genai";

declare const L: any;

// --- MOCK DATA (for initial seeding) ---
const mockUsers = {};

const mockCommunityPosts = [
    { id: 1, author: 'Youssef Hassan', title: 'Best time to plant corn in Upper Egypt?', content: 'I have a field near Luxor and I was wondering if it\'s too late to plant corn for this season. What are your experiences with the timing?', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), replies: [{id: 101, author: 'Fatima Zahra', content: 'You should be fine if you plant within the next week!', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)}] },
    { id: 2, author: 'Amina Khalil', title: 'Advice on dealing with tomato blight?', content: 'I\'ve noticed some early signs of blight on my tomato plants in the Delta region. What are the most effective organic treatments you\'ve used? I want to avoid harsh chemicals.', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), replies: [] },
    { id: 3, author: 'Ali Ahmed', title: 'Question about irrigation schedules', content: 'What is the optimal irrigation frequency for wheat during the heading stage? I am using drip irrigation.', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), replies: [{id: 102, author: 'Youssef Hassan', content: 'I usually water every 2-3 days at that stage, but it depends on soil moisture.', timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)}, {id: 103, author: 'Ali Ahmed', content: 'Thanks, that is helpful!', timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 + 3600000)}] }
];

const translations = {
    en: {
        // Auth
        appTitle: 'Agri-Optimize',
        appSubtitle: 'Your AI Farming Assistant',
        emailLabel: 'Email Address',
        passwordLabel: 'Password',
        login: 'Login',
        register: 'Register',
        fullNameLabel: 'Full Name',
        confirmPasswordLabel: 'Confirm Password',
        loginPrompt: "Already have an account?",
        registerPrompt: "Don't have an account?",
        loginLink: 'Login',
        registerLink: 'Register',
        forgotPassword: 'Forgot password?',
        resetPasswordTitle: 'Reset Your Password',
        resetPasswordSubtitle: "Enter your email address and we'll send you a link to get back into your account.",
        sendResetLink: 'Send Reset Link',
        backToLogin: 'Back to Login',
        authMessages: {
            registrationSuccess: 'Registration successful! Welcome aboard.',
            emailInUse: 'This email address is already in use.',
            passwordMismatch: 'Passwords do not match.',
            passwordInvalid: 'Password must be at least 8 characters and contain one number.',
            nameRequired: 'Full name is required.',
            nameInvalid: 'Full name can only contain letters and spaces.',
            invalidCredentials: 'Invalid email or password.',
            fieldLimitError: 'Free plan is limited to one field. Please upgrade to add more.',
            resetLinkSent: 'If an account with that email exists, a reset link has been sent.',
        },
        // Header & Nav
        welcome: 'Welcome',
        dashboard: 'Dashboard',
        myFields: 'My Fields',
        reports: 'Reports',
        community: 'Community',
        profile: 'Profile',
        plans: 'Plans',
        admin: 'Admin',
        freePlan: 'Free Plan',
        premiumPlan: 'Premium Plan',
        premiumTrial: 'Premium Trial',
        upgrade: 'Upgrade',
        logout: 'Logout',
        switchLanguage: 'العربية',
        // Dashboard
        myFieldsOverview: 'My Fields Overview',
        noFieldsOnMap: 'No fields to display. Add a field to see it on the map.',
        ndviHealth: 'NDVI (Plant Health)',
        soilMoisture: 'Soil Moisture',
        npkLevels: 'NPK Levels',
        heatStress: 'Heat Stress Temp',
        cropYieldPotential: 'Crop Yield Potential',
        premiumFeature: 'Premium Feature',
        upgradeNow: 'Upgrade Now',
        aiRecommendations: 'AI Recommendations',
        harvestPredictionTitle: '🌾 Harvest Prediction',
        harvestPredictionText: 'Expected harvest in 12 days with an estimated yield of {yield} tons/{unit}.',
        fertilizerAlertTitle: '❗ Fertilizer Alert',
        // General UI
        refreshData: 'Refresh Data',
        refreshing: 'Refreshing...',
        // New Indices
        evi: 'Enhanced Vegetation Index (EVI)',
        gci: 'Green Chlorophyll Index (GCI)',
        ndre: 'Red Edge Index (NDRE)',
        gndvi: 'Green NDVI (GNDVI)',
        ndwi: 'Water Index (NDWI)',
        msi: 'Moisture Stress Index (MSI)',
        // Alerts
        criticalAlerts: 'Critical Alerts',
        warningsTitle: 'Warnings',
        alertMessages: {
            ndviDrop: 'Significant NDVI drop of **{percentage}%** detected. **Immediate inspection** is recommended.',
            lowMoisture: 'Prolonged low soil moisture detected with no rain expected. **Irrigation is urgently needed.**',
            ndviIncrease: 'Unusual rapid NDVI increase of **{percentage}%** detected. This could indicate **weed growth** or over-fertilization. Field check suggested.',
            heatStress: 'Extreme heat warning: Temperatures above **{temp}** are forecasted for the next 3 days. Ensure **adequate irrigation** to prevent heat stress.',
            diseaseRisk: 'High disease risk detected due to prolonged high humidity and warm temperatures. **Scout the field** for signs of fungal infections like blight or mildew.',
            irrigationAlert: 'Scheduled irrigation for **{crop}** is due **{dueDate}**. Apply **{amount} L/m²**.'
        },
        emailAlertSent: 'An email alert for {fieldName} has been sent to {email}.',
        // Fields
        noFieldsFound: 'No fields found.',
        addFirstFieldPrompt: 'Add your first field to start monitoring.',
        addNewField: 'Add New Field',
        editField: 'Edit Field',
        deleteField: 'Delete Field',
        fieldDetails: {
            crop: 'Crop',
            size: 'Size',
            location: 'Location',
            irrigation: 'Irrigation',
            feddanUnit: 'feddan',
            acresUnit: 'acres'
        },
        fieldLocation: 'Field Location',
        noFieldsToDisplay: 'No fields to display. Please add a field.',
        mapLoadError: 'Could not load map.',
        healthStatus: 'Health Status',
        healthLegend: 'Health Legend',
        healthy: 'Healthy',
        moderate: 'Moderate',
        poor: 'Poor',
        aiFieldAnalysis: 'AI Field Analysis',
        analyzingData: 'Analyzing field data...',
        aiError: 'An error occurred while fetching the AI analysis.',
        // Water Management
        waterManagement: 'Water & Impact Management',
        cropAge: 'Crop Age',
        daysOld: 'days old',
        nextIrrigation: 'Next Irrigation',
        waterSaved: 'Water Saved',
        waterFootprint: 'Water Footprint',
        carbonFootprint: 'Carbon Saved',
        soilTexture: 'Soil Texture',
        soilTypes: {
            sandy: 'Sandy',
            sandyLoam: 'Sandy Loam',
            loam: 'Loam',
            clayLoam: 'Clay Loam',
            clay: 'Clay',
            unknown: 'N/A'
        },
        soilHealthScore: 'Soil Health Score',
        healthRatings: {
            good: 'Good',
            moderate: 'Moderate',
            poor: 'Poor'
        },
        // Weather
        weatherForecast: 'Weather Forecast',
        today: 'Today',
        precipitation: 'Precip',
        wind: 'Wind',
        // Add/Edit Field Modal
        addFieldModalTitle: 'Add a New Field',
        editFieldModalTitle: 'Edit Field Details',
        selectFieldLocation: 'Select Field Location',
        clearDrawing: 'Clear Drawing',
        fieldName: 'Field Name',
        fieldSize: 'Field Size',
        cropType: 'Crop Type',
        irrigationType: 'Irrigation Type',
        plantingDate: 'Planting Date',
        saveField: 'Save Field',
        saveChanges: 'Save Changes',
        cancel: 'Cancel',
        gettingLocation: 'Loading map...',
        detectLocation: 'Detect My Location',
        geolocationError: 'Could not detect location. Please enable permissions and try again.',
        enterLocationManually: 'Please enter location manually',
        geolocationNotSupported: 'Geolocation not supported',
        fieldNameRequired: 'Field name is required.',
        fieldNameInvalid: 'Field name can only contain letters, numbers, and spaces.',
        fieldSizeRequired: 'Field size is required.',
        fieldSizeInvalid: 'Please enter a valid positive number for the size.',
        drawBoundaryPrompt: 'Please draw the field boundary on the map.',
        aiLandValidationError: 'AI analysis indicates this is not an active agricultural area. Please select a valid farmland.',
        planLimitError: 'Field size of <strong>{size}</strong> exceeds your <strong>Free Plan limit of {limit}</strong>. Please draw a smaller field or upgrade your plan.',
        upgradePlan: 'Upgrade Plan',
        selectCrop: 'Select a crop',
        cropTypes: {
            wheat: 'Wheat',
            corn: 'Corn',
            tomato: 'Tomato',
            cucumber: 'Cucumber',
            cotton: 'Cotton',
            sugarcane: 'Sugarcane',
            potato: 'Potato',
            rice: 'Rice',
            onion: 'Onion',
            citrus: 'Citrus',
            barley: 'Barley',
        },
        selectSize: 'Select a size',
        fieldSizes: {
            '1': '1 feddan',
            '2': '2 feddans',
            '5': '5 feddans',
            '10': '10 feddans',
            '20': '20 feddans',
            '50': '50 feddans',
            '100': '100+ feddans'
        },
        // Delete Confirmation Modal
        confirmDeletionTitle: 'Confirm Deletion',
        confirmDeletionText: 'Are you sure you want to permanently delete',
        confirmDeletionWarning: 'This action cannot be undone.',
        confirmDelete: 'Confirm Delete',
        // Reports
        reportsTitle: 'Farm Performance Reports',
        overallAnalytics: 'Overall Analytics',
        fieldSpecificAnalysis: 'Field-Specific Analysis',
        selectFieldPrompt: 'Select a field to see details',
        totalFields: 'Total Fields',
        totalAcreage: 'Total Acreage',
        avgPlantHealth: 'Avg. Plant Health (NDVI)',
        totalEstYield: 'Total Estimated Yield',
        yieldUnit: 'tons',
        downloadPDF: 'Download PDF',
        downloadCSV: 'Download CSV',
        // Community
        communityTitle: 'Community Forum',
        askQuestion: 'Ask a Question',
        newPostTitle: 'Create a New Post',
        postTitleLabel: 'Title / Subject',
        postContentLabel: 'Your Question or Comment',
        submitPost: 'Submit Post',
        repliesCount: 'Replies',
        noPosts: 'No community posts yet. Be the first to ask a question!',
        postedBy: 'Posted by',
        ago: 'ago',
        days: 'days',
        day: 'day',
        hours: 'hours',
        hour: 'hour',
        minutes: 'minutes',
        minute: 'minute',
        justNow: 'Just now',
        titleRequired: 'Title is required.',
        contentRequired: 'Content is required.',
        viewReplies: 'View Replies',
        hideReplies: 'Hide Replies',
        addReply: 'Add Reply',
        yourReply: 'Your Reply...',
        edit: 'Edit',
        save: 'Save',
        sponsored: 'Sponsored',
        adTitle: 'Modernize Your Farm',
        adContent: 'Get the latest in precision agriculture technology. Improve yield and reduce costs.',
        adButton: 'Learn More',
        // Profile
        profileTitle: 'My Profile',
        editProfile: 'Edit Profile',
        bio: 'Bio',
        preferredUnits: 'Preferred Units',
        metric: 'Metric (°C, feddan)',
        imperial: 'Imperial (°F, acres)',
        // Plans
        plansTitle: 'Subscription Plans',
        plansSubtitle: 'Choose the plan that\'s right for your farm.',
        planRenewsIn: 'Plan Renews In',
        trialEndsIn: 'Trial Ends In',
        seconds: 'Seconds',
        currentPlan: 'Current Plan',
        upgradeToPro: 'Upgrade to Pro',
        startFreeTrial: 'Start 1-Month Free Trial',
        freePlanName: 'Free',
        proPlanName: 'Pro',
        enterprisePlanName: 'Enterprise',
        recommended: 'Recommended',
        pricePer6Months: '/ 6 months',
        currency: 'EGP',
        freePlanPrice: '0',
        proPlanPrice: '2000',
        enterprisePlanPrice: 'Custom',
        contactSales: 'Contact Sales',
        salesPhone: '+20 123 456 7890',
        salesEmail: 'sales@agri-optimize.com',
        freePlanFeatures: [
            '1 Field Monitoring (up to 5 feddans)',
            'NDVI, Moisture, NPK & Heat Stress Analysis',
            '7-Day Data History',
            'Community Forum Access',
            'Standard Email Support'
        ],
        proPlanFeatures: [
            'Up to 10 Fields (100 feddans total)',
            'All Advanced Vegetation Indices (EVI, GCI, etc.)',
            'AI-Powered Field Analysis & Recommendations',
            '1-Year Data History & Reporting',
            'Priority Email & Chat Support'
        ],
        enterprisePlanFeatures: [
            'Unlimited Fields & Acreage',
            'Custom AI Model Integration',
            'API Access for Integrations',
            'Dedicated Account Manager',
            'On-Site Training & Support',
        ],
        planUpgradeSuccess: 'Plan successfully upgraded to Premium!',
        trialStartedSuccess: 'Free trial started! Enjoy all premium features.',
        planLimitReachedTooltip: 'Upgrade to Pro to add more fields.',
        // Payment Modal
        payment: {
            title: 'Upgrade to Pro Plan',
            subtitle: 'Securely complete your payment',
            cardholderName: 'Cardholder Name',
            cardNumber: 'Card Number',
            expiryDate: 'Expiry Date (MM/YY)',
            cvc: 'CVC',
            payNow: 'Pay {price} {currency}',
            processing: 'Processing...',
            errors: {
                nameRequired: 'Cardholder name is required.',
                cardNumberInvalid: 'Please enter a valid card number.',
                expiryInvalid: 'Please enter a valid expiry date (MM/YY).',
                cvcInvalid: 'Please enter a valid CVC.',
            }
        },
        // Admin Panel
        adminPanel: 'Admin Panel',
        platformStats: 'Platform Statistics',
        totalWaterSaved: 'Total Water Saved',
        totalCarbonSaved: 'Total Carbon Saved',
        totalUsers: 'Total Users',
        totalFieldsMonitored: 'Total Fields Monitored',
        activeFreeUsers: 'Active Free Users',
        activePremiumUsers: 'Active Premium Users',
        subscriptionOverview: 'Subscription Overview',
        userManagement: 'User Management',
        searchUsers: 'Search users...',
        userName: 'User Name',
        userEmail: 'Email',
        userPlan: 'Plan',
        userFields: 'Fields',
        cubicMeters: 'm³',
        kgCO2e: 'kg CO₂e',
        // Tooltips
        tooltips: {
            ndvi: 'Normalized Difference Vegetation Index: Measures plant health and vigor based on how the plant reflects light. Higher values indicate healthier vegetation.',
            soilMoisture: 'The amount of water present in the soil. Crucial for plant growth and scheduling irrigation.',
            npk: 'Represents the levels of Nitrogen (N), Phosphorus (P), and Potassium (K) - essential macronutrients for plant growth.',
            heatStress: 'Indicates when temperatures are high enough to negatively impact crop growth and yield potential.',
            cropYield: 'A dynamic estimation of the total crop production per unit of area, based on health, weather, and growth stage. Helps in forecasting revenue and planning logistics.',
            totalFields: 'The total number of distinct fields registered under your account.',
            totalAcreage: 'The sum of the area of all your fields.',
            avgNdvi: "The average NDVI value across all your fields, providing a quick overview of your entire farm's health.",
            evi: 'Enhanced Vegetation Index: Similar to NDVI but corrects for atmospheric and soil background noise. It is more sensitive to changes in dense canopy areas.',
            gci: 'Green Chlorophyll Index: Measures the chlorophyll content in leaves, which is a key indicator of plant nitrogen levels and overall health during the growing season.',
            ndre: 'Normalized Difference Red Edge Index: Uses the red-edge band to measure health in mature crops when NDVI can become saturated. Good for late-season monitoring.',
            gndvi: 'Green Normalized Difference Vegetation Index: Similar to NDVI but more sensitive to chlorophyll concentration. Useful for detecting subtle changes in plant health.',
            ndwi: 'Normalized Difference Water Index: Measures the water content within plant leaves. Useful for monitoring drought stress and irrigation effectiveness.',
            msi: 'Moisture Stress Index: Indicates the level of water stress in plants. Lower values are better, indicating less stress.',
            aiAnalysis: "AI Field Analysis uses the Gemini model to interpret your field's sensor data (like NDVI, soil moisture, and NPK levels) in combination with weather forecasts. It provides a concise summary of your field's health, identifies potential issues or positive trends, and offers actionable recommendations tailored to your crop's specific growth stage. This helps you make more informed decisions, optimize resource use (water, fertilizer), and improve your potential crop yield."
        }
    },
    ar: {
        // Auth
        appTitle: 'أجري-أوبتمايز',
        appSubtitle: 'مساعدك الزراعي الذكي',
        emailLabel: 'البريد الإلكتروني',
        passwordLabel: 'كلمة المرور',
        login: 'تسجيل الدخول',
        register: 'تسجيل',
        fullNameLabel: 'الاسم الكامل',
        confirmPasswordLabel: 'تأكيد كلمة المرور',
        loginPrompt: "لديك حساب بالفعل؟",
        registerPrompt: 'ليس لديك حساب؟',
        loginLink: 'تسجيل الدخول',
        registerLink: 'سجل الآن',
        forgotPassword: 'هل نسيت كلمة المرور؟',
        resetPasswordTitle: 'إعادة تعيين كلمة المرور',
        resetPasswordSubtitle: 'أدخل بريدك الإلكتروني وسنرسل لك رابطًا للعودة إلى حسابك.',
        sendResetLink: 'إرسال رابط إعادة التعيين',
        backToLogin: 'العودة لتسجيل الدخول',
        authMessages: {
            registrationSuccess: 'تم التسجيل بنجاح! أهلاً بك.',
            emailInUse: 'عنوان البريد الإلكتروني هذا مستخدم بالفعل.',
            passwordMismatch: 'كلمتا المرور غير متطابقتين.',
            passwordInvalid: 'يجب أن تكون كلمة المرور 8 أحرف على الأقل وتحتوي على رقم.',
            nameRequired: 'الاسم الكامل مطلوب.',
            nameInvalid: 'الاسم الكامل يمكن أن يحتوي على أحرف ومسافات فقط.',
            invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
            fieldLimitError: 'الخطة المجانية تقتصر على حقل واحد. يرجى الترقية لإضافة المزيد.',
            resetLinkSent: 'إذا كان هناك حساب بهذا البريد الإلكتروني، فقد تم إرسال رابط إعادة التعيين.',
        },
        // Header & Nav
        welcome: 'أهلاً بك',
        dashboard: 'لوحة التحكم',
        myFields: 'حقولي',
        reports: 'التقارير',
        community: 'المجتمع',
        profile: 'ملفي الشخصي',
        plans: 'الخطط',
        admin: 'المسؤول',
        freePlan: 'الخطة المجانية',
        premiumPlan: 'الخطة المميزة',
        premiumTrial: 'تجربة مميزة',
        upgrade: 'ترقية',
        logout: 'تسجيل الخروج',
        switchLanguage: 'English',
        // Dashboard
        myFieldsOverview: 'نظرة عامة على حقولي',
        noFieldsOnMap: 'لا توجد حقول لعرضها. أضف حقلاً لرؤيته على الخريطة.',
        ndviHealth: 'مؤشر NDVI (صحة النبات)',
        soilMoisture: 'رطوبة التربة',
        npkLevels: 'مستويات NPK',
        heatStress: 'حرارة الإجهاد',
        cropYieldPotential: 'إمكانية إنتاجية المحصول',
        premiumFeature: 'ميزة مميزة',
        upgradeNow: 'الترقية الآن',
        aiRecommendations: 'توصيات الذكاء الاصطناعي',
        harvestPredictionTitle: '🌾 توقعات الحصاد',
        harvestPredictionText: 'الحصاد المتوقع خلال 12 يومًا بإنتاجية تقدر بـ {yield} طن/{unit}.',
        // General UI
        refreshData: 'تحديث البيانات',
        refreshing: 'جاري التحديث...',
        // New Indices
        evi: 'مؤشر الغطاء النباتي المحسن (EVI)',
        gci: 'مؤشر الكلوروفيل الأخضر (GCI)',
        ndre: 'مؤشر الحافة الحمراء (NDRE)',
        gndvi: 'مؤشر NDVI الأخضر (GNDVI)',
        ndwi: 'مؤشر المياه (NDWI)',
        msi: 'مؤشر إجهاد الرطوبة (MSI)',
        // Alerts
        criticalAlerts: 'تنبيهات حرجة',
        warningsTitle: 'تحذيرات',
        alertMessages: {
            ndviDrop: 'تم اكتشاف انخفاض كبير في مؤشر NDVI بنسبة **{percentage}%**. يوصى **بالفحص الفوري**.',
            lowMoisture: 'رطوبة التربة منخفضة لفترة طويلة مع عدم توقع هطول أمطار. **الري مطلوب بشكل عاجل**.',
            ndviIncrease: 'تم اكتشاف زيادة سريعة وغير طبيعية في مؤشر NDVI بنسبة **{percentage}%**. قد يشير هذا إلى **نمو الأعشاب الضارة** أو الإفراط في التسميد. يوصى بفحص الحقل.',
            heatStress: 'تحذير من الحرارة الشديدة: من المتوقع أن تتجاوز درجات الحرارة **{temp}** خلال الأيام الثلاثة القادمة. تأكد من **الري الكافي** لمنع الإجهاد الحراري.',
            diseaseRisk: 'تم اكتشاف خطر مرتفع للإصابة بالأمراض بسبب الرطوبة العالية لفترة طويلة ودرجات الحرارة الدافئة. يوصى **بتفقد الحقل** بحثًا عن علامات العدوى الفطرية مثل اللفحة أو البياض الدقيقي.',
            irrigationAlert: 'الري المجدول لمحصول **{crop}** مستحق **{dueDate}**. استخدم **{amount} لتر/م²**.'
        },
        emailAlertSent: 'تم إرسال تنبيه عبر البريد الإلكتروني بخصوص {fieldName} إلى {email}.',
        // Fields
        noFieldsFound: 'لم يتم العثور على حقول.',
        addFirstFieldPrompt: 'أضف حقلك الأول لبدء المراقبة.',
        addNewField: 'أضف حقلًا جديدًا',
        editField: 'تعديل الحقل',
        deleteField: 'حذف الحقل',
        fieldDetails: {
            crop: 'المحصول',
            size: 'المساحة',
            location: 'الموقع',
            irrigation: 'الري',
            feddanUnit: 'فدان',
            acresUnit: 'فدان أمريكي'
        },
        fieldLocation: 'موقع الحقل',
        noFieldsToDisplay: 'لا توجد حقول لعرضها. يرجى إضافة حقل.',
        mapLoadError: 'تعذر تحميل الخريطة.',
        healthStatus: 'الحالة الصحية',
        healthLegend: 'مفتاح الحالة',
        healthy: 'صحي',
        moderate: 'متوسط',
        poor: 'ضعيف',
        aiFieldAnalysis: 'تحليل الذكاء الاصطناعي',
        analyzingData: 'جاري تحليل بيانات الحقل...',
        aiError: 'حدث خطأ أثناء جلب تحليل الذكاء الاصطناعي.',
        // Water Management
        waterManagement: 'إدارة المياه والأثر البيئي',
        cropAge: 'عمر المحصول',
        daysOld: 'يوم',
        nextIrrigation: 'الري التالي',
        waterSaved: 'المياه الموفرة',
        waterFootprint: 'البصمة المائية',
        carbonFootprint: 'الكربون الموفر',
        soilTexture: 'قوام التربة',
        soilTypes: {
            sandy: 'رملية',
            sandyLoam: 'رملية طميية',
            loam: 'طميية',
            clayLoam: 'طينية طميية',
            clay: 'طينية',
            unknown: 'غير متاح'
        },
        soilHealthScore: 'صحة التربة',
        healthRatings: {
            good: 'جيدة',
            moderate: 'متوسطة',
            poor: 'ضعيفة'
        },
        // Weather
        weatherForecast: 'توقعات الطقس',
        today: 'اليوم',
        precipitation: 'هطول',
        wind: 'رياح',
        // Add/Edit Field Modal
        addFieldModalTitle: 'إضافة حقل جديد',
        editFieldModalTitle: 'تعديل تفاصيل الحقل',
        selectFieldLocation: 'حدد موقع الحقل',
        clearDrawing: 'مسح الرسم',
        fieldName: 'اسم الحقل',
        fieldSize: 'مساحة الحقل',
        cropType: 'نوع المحصول',
        irrigationType: 'نوع الري',
        plantingDate: 'تاريخ الزراعة',
        saveField: 'حفظ الحقل',
        saveChanges: 'حفظ التغييرات',
        cancel: 'إلغاء',
        gettingLocation: 'جاري تحميل الخريطة...',
        detectLocation: 'تحديد موقعي',
        geolocationError: 'تعذر تحديد موقعك. يرجى تفعيل الأذونات والمحاولة مرة أخرى.',
        enterLocationManually: 'يرجى إدخال الموقع يدويًا',
        geolocationNotSupported: 'تحديد الموقع الجغرافي غير مدعوم',
        fieldNameRequired: 'اسم الحقل مطلوب.',
        fieldNameInvalid: 'يمكن أن يحتوي اسم الحقل على أحرف وأرقام ومسافات فقط.',
        fieldSizeRequired: 'مساحة الحقل مطلوبة.',
        fieldSizeInvalid: 'الرجاء إدخال رقم موجب صالح للمساحة.',
        drawBoundaryPrompt: 'يرجى رسم حدود الحقل على الخريطة.',
        aiLandValidationError: 'يشير تحليل الذكاء الاصطناعي إلى أن هذه ليست منطقة زراعية نشطة. يرجى تحديد أرض زراعية صالحة.',
        planLimitError: 'مساحة الحقل <strong>{size}</strong> تتجاوز حد <strong>الخطة المجانية وهو {limit}</strong>. يرجى رسم حقل أصغر أو ترقية خطتك.',
        upgradePlan: 'ترقية الخطة',
        selectCrop: 'اختر محصولًا',
        cropTypes: {
            wheat: 'قمح',
            corn: 'ذرة',
            tomato: 'طماطم',
            cucumber: 'خيار',
            cotton: 'قطن',
            sugarcane: 'قصب السكر',
            potato: 'بطاطس',
            rice: 'أرز',
            onion: 'بصل',
            citrus: 'موالح',
            barley: 'شعير',
        },
        selectSize: 'اختر المساحة',
        fieldSizes: {
            '1': '1 فدان',
            '2': '2 فدان',
            '5': '5 أفدنة',
            '10': '10 أفدنة',
            '20': '20 فدانًا',
            '50': '50 فدانًا',
            '100': '100+ فدان'
        },
        // Delete Confirmation Modal
        confirmDeletionTitle: 'تأكيد الحذف',
        confirmDeletionText: 'هل أنت متأكد أنك تريد حذف',
        confirmDeletionWarning: 'لا يمكن التراجع عن هذا الإجراء.',
        confirmDelete: 'تأكيد الحذف',
        // Reports
        reportsTitle: 'تقارير أداء المزرعة',
        overallAnalytics: 'التحليلات الإجمالية',
        fieldSpecificAnalysis: 'تحليل خاص بالحقل',
        selectFieldPrompt: 'اختر حقلاً لرؤية التفاصيل',
        totalFields: 'إجمالي الحقول',
        totalAcreage: 'إجمالي المساحة',
        avgPlantHealth: 'متوسط صحة النبات (NDVI)',
        totalEstYield: 'إجمالي الإنتاج المقدر',
        yieldUnit: 'طن',
        downloadPDF: 'تحميل PDF',
        downloadCSV: 'تحميل CSV',
        // Community
        communityTitle: 'منتدى المجتمع',
        askQuestion: 'اطرح سؤالاً',
        newPostTitle: 'إنشاء منشور جديد',
        postTitleLabel: 'العنوان / الموضوع',
        postContentLabel: 'سؤالك أو تعليقك',
        submitPost: 'إرسال المنشور',
        repliesCount: 'ردود',
        noPosts: 'لا توجد منشورات في المجتمع حتى الآن. كن أول من يطرح سؤالاً!',
        postedBy: 'نشر بواسطة',
        ago: 'منذ',
        days: 'أيام',
        day: 'يوم',
        hours: 'ساعات',
        hour: 'ساعة',
        minutes: 'دقائق',
        minute: 'دقيقة',
        justNow: 'الآن',
        titleRequired: 'العنوان مطلوب.',
        contentRequired: 'المحتوى مطلوب.',
        viewReplies: 'عرض الردود',
        hideReplies: 'إخفاء الردود',
        addReply: 'أضف رداً',
        yourReply: 'ردك...',
        edit: 'تعديل',
        save: 'حفظ',
        sponsored: 'إعلان ممول',
        adTitle: 'حدث مزرعتك',
        adContent: 'احصل على أحدث تقنيات الزراعة الدقيقة. حسن إنتاجيتك وقلل التكاليف.',
        adButton: 'اعرف المزيد',
        // Profile
        profileTitle: 'ملفي الشخصي',
        editProfile: 'تعديل الملف الشخصي',
        bio: 'نبذة تعريفية',
        preferredUnits: 'الوحدات المفضلة',
        metric: 'متري (مئوية، فدان)',
        imperial: 'إمبراطوري (فهرنهايت، فدان أمريكي)',
        // Plans
        plansTitle: 'خطط الاشتراك',
        plansSubtitle: 'اختر الخطة المناسبة لمزرعتك.',
        planRenewsIn: 'تجديد الخطة خلال',
        trialEndsIn: 'تنتهي النسخة التجريبية في',
        seconds: 'ثواني',
        currentPlan: 'الخطة الحالية',
        upgradeToPro: 'الترقية إلى Pro',
        startFreeTrial: 'ابدأ تجربة مجانية لمدة شهر',
        freePlanName: 'المجانية',
        proPlanName: 'الاحترافية',
        enterprisePlanName: 'المؤسسات',
        recommended: 'موصى به',
        pricePer6Months: '/ 6 أشهر',
        currency: 'جنيه',
        freePlanPrice: '0',
        proPlanPrice: '2000',
        enterprisePlanPrice: 'مخصص',
        contactSales: 'تواصل مع المبيعات',
        salesPhone: '+20 123 456 7890',
        salesEmail: 'sales@agri-optimize.com',
        freePlanFeatures: [
            'مراقبة حقل واحد (حتى 5 فدان)',
            'تحليل NDVI، الرطوبة، NPK والإجهاد الحراري',
            'سجل بيانات لمدة 7 أيام',
            'الوصول إلى منتدى المجتمع',
            'دعم فني عادي عبر البريد الإلكتروني'
        ],
        proPlanFeatures: [
            'حتى 10 حقول (إجمالي 100 فدان)',
            'جميع مؤشرات الغطاء النباتي المتقدمة (EVI, GCI, إلخ)',
            'تحليل وتوصيات الحقل بالذكاء الاصطناعي',
            'سجل وتقارير بيانات لمدة عام كامل',
            'دعم فني ذو أولوية عبر البريد الإلكتروني والدردشة'
        ],
        enterprisePlanFeatures: [
            'حقول ومساحات غير محدودة',
            'تكامل نماذج الذكاء الاصطناعي المخصصة',
            'الوصول إلى API للتكاملات',
            'مدير حساب مخصص',
            'تدريب ودعم في الموقع',
        ],
        planUpgradeSuccess: 'تمت ترقية الخطة بنجاح إلى المميزة!',
        trialStartedSuccess: 'بدأت الفترة التجريبية المجانية! استمتع بجميع الميزات المتميزة.',
        planLimitReachedTooltip: 'قم بالترقية إلى الخطة الاحترافية لإضافة المزيد من الحقول.',
        // Payment Modal
        payment: {
            title: 'الترقية إلى الخطة الاحترافية',
            subtitle: 'أكمل عملية الدفع بأمان',
            cardholderName: 'اسم صاحب البطاقة',
            cardNumber: 'رقم البطاقة',
            expiryDate: 'تاريخ الانتهاء (YY/MM)',
            cvc: 'CVC',
            payNow: 'ادفع {price} {currency}',
            processing: 'جاري المعالجة...',
            errors: {
                nameRequired: 'اسم صاحب البطاقة مطلوب.',
                cardNumberInvalid: 'الرجاء إدخال رقم بطاقة صحيح.',
                expiryInvalid: 'الرجاء إدخال تاريخ انتهاء صحيح (YY/MM).',
                cvcInvalid: 'الرجاء إدخال رمز CVC صحيح.',
            }
        },
        // Admin Panel
        adminPanel: 'لوحة تحكم المسؤول',
        platformStats: 'إحصائيات المنصة',
        totalWaterSaved: 'إجمالي المياه الموفرة',
        totalCarbonSaved: 'إجمالي الكربون الموفر',
        totalUsers: 'إجمالي المستخدمين',
        totalFieldsMonitored: 'إجمالي الحقول المراقبة',
        activeFreeUsers: 'المستخدمون المجانيون',
        activePremiumUsers: 'المستخدمون المميزون',
        subscriptionOverview: 'نظرة عامة على الاشتراكات',
        userManagement: 'إدارة المستخدمين',
        searchUsers: 'ابحث عن مستخدم...',
        userName: 'اسم المستخدم',
        userEmail: 'البريد الإلكتروني',
        userPlan: 'الخطة',
        userFields: 'الحقول',
        cubicMeters: 'م³',
        kgCO2e: 'كجم CO₂e',
        // Tooltips
        tooltips: {
            ndvi: 'مؤشر اختلاف الغطاء النباتي الطبيعي: يقيس صحة النبات وحيويته بناءً على كيفية عكس النبات للضوء. القيم الأعلى تشير إلى غطاء نباتي أكثر صحة.',
            soilMoisture: 'كمية الماء الموجودة في التربة. ضرورية لنمو النبات وجدولة الري.',
            npk: 'يمثل مستويات النيتروجين (N) والفوسفور (P) والبوتاسيوم (K) - وهي مغذيات أساسية لنمو النبات.',
            heatStress: 'يشير إلى متى تكون درجات الحرارة مرتفعة بما يكفي للتأثير سلبًا على نمو المحاصيل والإنتاجية المحتملة.',
            cropYield: 'تقدير ديناميكي لإجمالي إنتاج المحصول لكل وحدة مساحة، بناءً على الصحة والطقس ومرحلة النمو. يساعد في توقع الإيرادات وتخطيط الخدمات اللوجستية.',
            totalFields: 'العدد الإجمالي للحقول المسجلة في حسابك.',
            totalAcreage: 'مجموع مساحة جميع حقولك.',
            avgNdvi: 'متوسط قيمة مؤشر NDVI عبر جميع حقولك، مما يوفر نظرة عامة سريعة على صحة مزرعتك بأكملها.',
            evi: 'مؤشر الغطاء النباتي المحسن: مشابه لمؤشر NDVI ولكنه يصحح بعض الظروف الجوية وضوضاء خلفية التربة. وهو أكثر حساسية للتغيرات في المناطق ذات الغطاء النباتي الكثيف.',
            gci: 'مؤشر الكلوروفيل الأخضر: يقيس محتوى الكلوروفيل في الأوراق، وهو مؤشر رئيسي لمستويات النيتروجين في النبات والصحة العامة خلال موسم النمو.',
            ndre: 'مؤشر اختلاف الحافة الحمراء المعياري: يستخدم نطاق الحافة الحمراء لقياس صحة المحاصيل الناضجة عندما يصل NDVI إلى مرحلة التشبع. جيد للمراقبة في أواخر الموسم.',
            gndvi: 'مؤشر اختلاف الغطاء النباتي الطبيعي الأخضر: مشابه لمؤشر NDVI ولكنه أكثر حساسية لتركيز الكلوروفيل. مفيد للكشف عن التغيرات الطفيفة في صحة النبات.',
            ndwi: 'مؤشر اختلاف المياه المعياري: يقيس محتوى الماء داخل أوراق النبات. مفيد لمراقبة إجهاد الجفاف وفعالية الري.',
            msi: 'مؤشر إجهاد الرطوبة: يشير إلى مستوى إجهاد الماء في النباتات. القيم المنفضة أفضل، مما يشير إلى إجهاد أقل.',
            aiAnalysis: "يستخدم تحليل الحقل بالذكاء الاصطناعي نموذج Gemini لتفسير بيانات مستشعرات حقلك (مثل NDVI ورطوبة التربة ومستويات NPK) مع توقعات الطقس. يقدم ملخصًا موجزًا لصحة حقلك، ويحدد المشكلات المحتملة أو الاتجاهات الإيجابية، ويقدم توصيات عملية مصممة خصيصًا لمرحلة نمو محصولك. يساعدك هذا على اتخاذ قرارات مستنيرة، وتحسين استخدام الموارد (المياه والأسمدة)، وزيادة إنتاجية محصولك المحتملة."
        }
    }
};

// --- PERSISTENT APP DATA ---
let allUsers = {};
let allPosts = [];
let allUserSettings = {};

// --- APPLICATION STATE ---
let state = {
    currentUser: null,
    currentUserEmail: null,
    currentView: 'dashboard',
    authView: 'login', // 'login', 'register', or 'forgot'
    selectedFieldId: null,
    editingFieldId: null,
    reportSelectedFieldId: null,
    lang: 'en',
    communitySelectedPostId: null,
    editingContent: { type: null, id: null }, // { type: 'post' | 'reply', id: number }
    editText: '', // Holds the text for the currently edited item
    isRefreshing: false,
    sentAlerts: [], // Tracks sent alerts to avoid duplicates, e.g., ['fieldId-alertType']
    aiAnalysisCache: {}, // { [cacheKey]: { analysis: '...', timestamp: Date.now() } }
    isEditingProfile: false,
    planCountdownInterval: null,
    isAdmin: false,
};

let aiAnalysisDebounceTimer = null;
let reportAiAnalysisDebounceTimer = null; // for report view
let landValidationDebounceTimer = null; // for add field view
let newFieldBoundary: any[] | null = null;
let fieldMapInstance: any = null;
let dashboardMapInstance: any = null;
let modalMapInstance: any = null;
let drawnItems: any = null;


const AI_ANALYSIS_CACHE_DURATION_MS = 3600 * 1000; // 1 hour cache validity


// --- DOM ELEMENTS ---
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const authContainer = document.getElementById('auth-container');
const logoutButton = document.getElementById('logout-button');
const langSwitcher = document.getElementById('lang-switcher');
const welcomeMessage = document.getElementById('welcome-message');
const planStatusContainer = document.getElementById('plan-status');
const mainContent = document.getElementById('main-content');
const desktopNav = document.getElementById('desktop-nav');
const navLinks = document.querySelectorAll('.nav-link');
const addFieldModal = document.getElementById('add-field-modal');
const confirmationModal = document.getElementById('confirmation-modal');
const newPostModal = document.getElementById('new-post-modal');
const paymentModal = document.getElementById('payment-modal');
const toastContainer = document.getElementById('toast-container');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNav = document.getElementById('mobile-nav');
const mobileNavOverlay = document.getElementById('mobile-nav-overlay');

// --- DATA PERSISTENCE ---
/**
 * Saves the entire application data and session state to localStorage.
 */
function saveAppData() {
    const appData = {
        users: allUsers,
        posts: allPosts,
        userSettings: allUserSettings,
        session: {
            lang: state.lang,
            lastUserEmail: state.currentUserEmail
        }
    };
    localStorage.setItem('agriOptimizeData', JSON.stringify(appData));
}

/**
 * Loads application data from localStorage. If not found, initializes with mock data.
 */
function loadAppData() {
    const savedData = localStorage.getItem('agriOptimizeData');
    if (savedData) {
        const appData = JSON.parse(savedData);
        // Date strings in posts need to be converted back to Date objects
        if (appData.posts) {
            appData.posts.forEach(post => {
                post.timestamp = new Date(post.timestamp);
                post.replies.forEach(reply => reply.timestamp = new Date(reply.timestamp));
            });
        }
        allUsers = appData.users || {};
        allPosts = appData.posts || [];
        allUserSettings = appData.userSettings || {};
        state.lang = appData.session?.lang || 'en';
        state.currentUserEmail = appData.session?.lastUserEmail || null;
    } else {
        // First time load: create a demo user and an admin user
        const demoUserFields = [{
            id: 1, name: 'Nile Delta Wheat Field', size: 15.5, crop: 'Wheat', location: { lat: 30.85, lng: 31.15 },
            boundary: [[30.851, 31.149], [30.851, 31.151], [30.849, 31.151], [30.849, 31.149]],
            irrigation: 'Drip', plantingDate: '2023-11-20',
            ndvi: 0.78, yield: 2.5, waterSaved: 1200, carbonSaved: 50,
            ndviHistory: [0.72, 0.73, 0.75, 0.76, 0.77, 0.77, 0.78],
            moistureHistory: [60, 62, 61, 63, 65, 64, 65],
            yieldHistory: [2.2, 2.2, 2.3, 2.3, 2.4, 2.5, 2.5],
            weather: { current: { temp: 30, condition: 'Clear', icon: '☀️', precipitation: 5, wind: 12 }, forecast: [{ day: 'Tomorrow', temp: 31, icon: '☀️' }, { day: 'Fri', temp: 32, icon: '☀️' }, { day: 'Sat', temp: 30, icon: '⛅' }] },
            npkLevels: [80, 75, 70],
            evi: 0.68, gci: 8.5, ndre: 0.6, gndvi: 0.75, ndwi: 0.4, msi: 0.9,
            eviHistory: [0.62, 0.63, 0.64, 0.65, 0.66, 0.67, 0.68],
            gciHistory: [7.0, 7.3, 7.6, 7.9, 8.1, 8.3, 8.5],
            ndreHistory: [0.52, 0.53, 0.55, 0.56, 0.58, 0.59, 0.6],
            gndviHistory: [0.68, 0.69, 0.70, 0.71, 0.72, 0.73, 0.75],
            ndwiHistory: [0.32, 0.33, 0.35, 0.36, 0.37, 0.38, 0.4],
            msiHistory: [1.0, 0.98, 0.96, 0.94, 0.92, 0.91, 0.9]
        }];

        const premiumUserField = [{
            id: 2, name: 'Faiyum Oasis Tomato Farm', size: 8.2, crop: 'Tomato', location: { lat: 29.30, lng: 30.84 },
            boundary: [[29.301, 30.839], [29.301, 30.841], [29.299, 30.841], [29.299, 30.839]],
            irrigation: 'Sprinkler', plantingDate: '2024-03-15',
            ndvi: 0.82, yield: 4.5, waterSaved: 950, carbonSaved: 35,
            ndviHistory: [0.75, 0.76, 0.78, 0.79, 0.81, 0.81, 0.82],
            moistureHistory: [55, 58, 57, 60, 62, 61, 63],
            yieldHistory: [3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.5],
            weather: { current: { temp: 32, condition: 'Sunny', icon: '☀️', precipitation: 0, wind: 10 }, forecast: [{ day: 'Tomorrow', temp: 33, icon: '☀️' }, { day: 'Fri', temp: 34, icon: '☀️' }, { day: 'Sat', temp: 31, icon: '⛅' }] },
            npkLevels: [75, 80, 65],
            evi: 0.72, gci: 9.0, ndre: 0.65, gndvi: 0.78, ndwi: 0.45, msi: 0.85,
            eviHistory: [0.65, 0.66, 0.67, 0.68, 0.70, 0.71, 0.72],
            gciHistory: [8.0, 8.2, 8.4, 8.6, 8.8, 8.9, 9.0],
            ndreHistory: [0.55, 0.57, 0.59, 0.60, 0.62, 0.63, 0.65],
            gndviHistory: [0.70, 0.71, 0.72, 0.74, 0.75, 0.76, 0.78],
            ndwiHistory: [0.35, 0.37, 0.38, 0.40, 0.41, 0.43, 0.45],
            msiHistory: [0.95, 0.93, 0.91, 0.89, 0.87, 0.86, 0.85]
        }];

        allUsers = {
            'farmer@demo.com': {
                name: 'Demo Farmer',
                passwordHash: hashPassword('password123'),
                plan: 'Premium',
                planExpiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
                trialAvailable: false,
                trialExpiryDate: null,
                bio: 'A demo farmer exploring the premium features of Agri-Optimize.',
                preferredUnits: 'metric',
                fields: demoUserFields
            },
            'admin@agri-optimize.com': {
                name: 'Platform Administrator',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null,
                trialAvailable: false,
                trialExpiryDate: null,
                bio: 'System administrator.',
                preferredUnits: 'metric',
                fields: []
            },
             // New Admin Users
            'mohammed.wael@agri-optimize.com': {
                name: 'Mohammed Wael',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            'mohammed.ahmed@agri-optimize.com': {
                name: 'Mohammed Ahmed',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            'mostafa.saber@agri-optimize.com': {
                name: 'Mostafa Saber',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            'abdalrhman.mahmoud@agri-optimize.com': {
                name: 'Abdalrhman Mahmoud',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            'ahmed.sayed@agri-optimize.com': {
                name: 'Ahmed Sayed',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            'dr.yasser@agri-optimize.com': {
                name: 'Dr Yasser',
                passwordHash: hashPassword('admin123'),
                plan: 'Admin',
                role: 'admin',
                planExpiryDate: null, bio: 'Admin Staff', preferredUnits: 'metric', fields: []
            },
            // New Premium User
            'nour.ibrahim@demo.com': {
                name: 'Nour Ibrahim',
                passwordHash: hashPassword('password123'),
                plan: 'Premium',
                planExpiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months from now
                trialAvailable: false,
                trialExpiryDate: null,
                bio: 'Premium user with a farm in Faiyum.',
                preferredUnits: 'metric',
                fields: premiumUserField
            }
        };
        allPosts = JSON.parse(JSON.stringify(mockCommunityPosts));
        // Convert date strings from JSON.stringify back to Date objects
        allPosts.forEach(post => {
            post.timestamp = new Date(post.timestamp);
            post.replies.forEach(reply => reply.timestamp = new Date(reply.timestamp));
        });
        allUserSettings = {};
        saveAppData(); // Initial save
    }
}

/**
 * Updates a specific setting for the current user and persists it.
 * @param {string} key - The setting key to update.
 * @param {any} value - The new value for the setting.
 */
function updateCurrentUserSetting(key, value) {
    if (!state.currentUserEmail) return;

    if (!allUserSettings[state.currentUserEmail]) {
        allUserSettings[state.currentUserEmail] = {};
    }
    allUserSettings[state.currentUserEmail][key] = value;
    saveAppData();
}

/**
 * Applies persisted settings for a given user to the global state.
 * @param {string} email - The user's email.
 */
function applyUserSettings(email) {
    const settings = allUserSettings[email] || {};
    state.lang = settings.lang || state.lang || 'en';
    // If user is admin, default to admin view, otherwise use saved view or dashboard
    state.currentView = state.isAdmin ? 'admin' : (settings.lastView || 'dashboard');
    state.selectedFieldId = settings.lastSelectedFieldId || null;
    state.reportSelectedFieldId = settings.lastReportSelectedFieldId || null;
    state.communitySelectedPostId = settings.lastCommunitySelectedPostId || null;
}

// FIX: Implement missing helper functions
// --- UTILITY & HELPER FUNCTIONS ---

/**
 * A mock password hashing function for demonstration purposes.
 * In a real application, use a library like bcrypt.
 * @param {string} password - The password to hash.
 * @returns {string} A simulated hash.
 */
function hashPassword(password: string): string {
    // This is not secure. For demo purposes only.
    return `hashed_${password.split('').reverse().join('')}`;
}

/**
 * Calculates the age of a crop in days from its planting date.
 * @param {string | Date} plantingDate - The date the crop was planted.
 * @returns {number} The age of the crop in days.
 */
function calculateCropAge(plantingDate: string | Date): number {
    const pDate = typeof plantingDate === 'string' ? new Date(plantingDate) : plantingDate;
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - pDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Converts temperature from Celsius to Fahrenheit.
 * @param {number} celsius - The temperature in Celsius.
 * @returns {number} The temperature in Fahrenheit.
 */
function celsiusToFahrenheit(celsius: number): number {
    return Math.round(celsius * 9 / 5 + 32);
}

/**
 * Displays temperature in the user's preferred unit (°C or °F).
 * @param {number} tempC - The temperature in Celsius.
 * @returns {string} The formatted temperature string.
 */
function displayTemp(tempC: number): string {
    if (state.currentUser?.preferredUnits === 'imperial') {
        return `${celsiusToFahrenheit(tempC)}°F`;
    }
    return `${Math.round(tempC)}°C`;
}

/**
 * Displays field size in the user's preferred unit (feddan or acres).
 * @param {number} size - The size of the field (assumed to be in feddan).
 * @returns {string} The formatted size string.
 */
function displaySize(size: number): string {
    const t = translations[state.lang];
    const units = state.currentUser?.preferredUnits || 'metric';
    if (units === 'imperial') {
        const acres = size * 1.038; // 1 Feddan is approx 1.038 acres
        return `${acres.toFixed(1)} ${t.fieldDetails.acresUnit}`;
    }
    return `${size.toFixed(1)} ${t.fieldDetails.feddanUnit}`;
}

/**
 * Checks if the current user has a Premium plan or an active trial.
 * @returns {boolean} True if the user has premium access.
 */
function isPremiumOrTrial(): boolean {
    if (!state.currentUser) return false;
    if (state.currentUser.plan === 'Premium') return true;
    if (state.currentUser.trialAvailable && state.currentUser.trialExpiryDate) {
        return new Date(state.currentUser.trialExpiryDate) > new Date();
    }
    return false;
}

/**
 * Checks if the user is currently within a trial period.
 * @returns {boolean} True if the trial is active.
 */
function isTrialActive(): boolean {
    if (!state.currentUser) return false;
    // This checks if the user's main plan is 'Free' but they have an active trial expiry date.
    if (state.currentUser.plan === 'Free' && state.currentUser.trialExpiryDate && new Date(state.currentUser.trialExpiryDate) > new Date()) {
        return true;
    }
    // Also covers the case where the plan is 'Premium' due to a trial, and the expiry date is in the future.
    if (state.currentUser.plan === 'Premium' && state.currentUser.trialExpiryDate && new Date(state.currentUser.trialExpiryDate) > new Date()) {
        return true;
    }
    return false;
}

/**
 * Calculates various metrics related to water management and yield prediction.
 * @param {object} field - The field data.
 * @returns {object} An object with calculated data.
 */
function getWaterAndFootprintData(field: any): any {
    const cropAge = calculateCropAge(field.plantingDate);
    // Simple logic: older crops need less frequent watering.
    const irrigationInterval = field.crop === 'Wheat' ? 7 : (field.crop === 'Corn' ? 5 : 6);
    const daysSincePlanting = cropAge;
    const daysUntilNextIrrigation = irrigationInterval - (daysSincePlanting % irrigationInterval);
    const nextIrrigationDateObj = new Date();
    nextIrrigationDateObj.setDate(nextIrrigationDateObj.getDate() + daysUntilNextIrrigation);
    
    const nextIrrigationDate = nextIrrigationDateObj.toLocaleDateString(state.lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long' });

    // Simple prediction based on NDVI and age
    const predictedYield = (field.yieldHistory[field.yieldHistory.length - 1] || 2.0) * (1 + (field.ndvi - 0.7) / 2);

    return {
        cropAge,
        daysUntilNextIrrigation,
        nextIrrigationDate,
        nextIrrigationAmount: field.crop === 'Tomato' ? 30 : 25,
        predictedYield: Math.max(0.5, predictedYield) // ensure non-negative yield
    };
}

/**
 * Determines soil texture based on field properties (mocked).
 * @param {object} field The field data.
 * @returns {string} The key for the soil type.
 */
function getSoilTexture(field: any): string {
    const textures = ['sandy', 'sandyLoam', 'loam', 'clayLoam', 'clay'];
    // Mock based on field ID to be deterministic for the demo
    return textures[field.id % textures.length];
}

/**
 * Calculates a soil health score based on various metrics.
 * @param {object} field The field data.
 * @returns {object} An object with score, rating, and color class.
 */
function getSoilHealthScore(field: any): { score: number, rating: string, colorClass: string } {
    const t = translations[state.lang].healthRatings;
    // Score based on NPK levels (normalized to 0-100) and moisture
    const nScore = Math.min(1, field.npkLevels[0] / 80); // Ideal N is 80
    const pScore = Math.min(1, field.npkLevels[1] / 70); // Ideal P is 70
    const kScore = Math.min(1, field.npkLevels[2] / 75); // Ideal K is 75
    
    const latestMoisture = field.moistureHistory[field.moistureHistory.length - 1];
    // Ideal moisture is between 40 and 70
    const moistureScore = 1 - Math.abs(latestMoisture - 55) / 45;

    const score = ((nScore + pScore + kScore) / 3 * 0.6 + moistureScore * 0.4) * 10;
    const finalScore = parseFloat(score.toFixed(1));

    if (finalScore >= 7.5) {
        return { score: finalScore, rating: t.good, colorClass: 'bg-green-100 text-green-800' };
    } else if (finalScore >= 5) {
        return { score: finalScore, rating: t.moderate, colorClass: 'bg-yellow-100 text-yellow-800' };
    } else {
        return { score: finalScore, rating: t.poor, colorClass: 'bg-red-100 text-red-800' };
    }
}

/**
 * Converts simple markdown (bold) to HTML.
 * @param {string} text - The markdown text.
 * @returns {string} The HTML string.
 */
function markdownToHtml(text: string): string {
    if (!text) return '';
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

/**
 * Simulates sending an email alert for a critical issue.
 * @param {object} user - The user object.
 * @param {object} field - The field object.
 * @param {object} alert - The alert object.
 */
function sendEmailAlert(user: any, field: any, alert: any) {
    const t = translations[state.lang];
    const message = t.emailAlertSent
        .replace('{fieldName}', field.name)
        .replace('{email}', state.currentUserEmail);
        
    console.log(`SIMULATING EMAIL: To: ${state.currentUserEmail}, Subject: Critical Alert for ${field.name}, Body: ${alert.message}`);
    // In a real app, this would be an API call. For now, show a toast.
    showToast(message, 'info');
}

/**
 * Renders an info tooltip icon.
 * @param {string} text - The tooltip content.
 * @returns {string} HTML string for the tooltip.
 */
function renderInfoTooltip(text: string): string {
    return `
        <div class="relative group flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 cursor-pointer" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
            </svg>
            <div class="absolute bottom-full mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none ${state.lang === 'ar' ? 'right-0' : 'left-1/2 -translate-x-1/2'}">
                ${text}
                <svg class="absolute text-gray-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255" xml:space="preserve"><polygon class="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
            </div>
        </div>
    `;
}

/**
 * Renders a statistic card component.
 * @param {string} icon - The emoji icon.
 * @param {string} title - The card title.
 * @param {string | number} value - The value to display.
 * @param {string} [tooltipText] - Optional text for the info tooltip.
 * @returns {string} HTML string for the stat card.
 */
function renderStatCard(icon: string, title: string, value: string | number, tooltipText?: string): string {
    return `
        <div class="bg-white p-4 rounded-lg shadow-md">
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="text-sm font-medium text-gray-500">${title}</h4>
                    <p class="text-2xl font-bold mt-1">${value}</p>
                </div>
                <div class="flex items-center space-x-2">
                     <span class="text-2xl">${icon}</span>
                     ${tooltipText ? renderInfoTooltip(tooltipText) : ''}
                </div>
            </div>
        </div>
    `;
}

/**
 * Renders an AI recommendation item.
 * @param {string} title - The recommendation title.
 * @param {string} text - The recommendation body text.
 * @param {string} type - The type of recommendation ('critical', 'warning', 'info', 'success').
 * @returns {string} The HTML string for the recommendation.
 */
function renderRecommendation(title: string, text: string, type: string): string {
    const styles = {
        critical: { border: 'border-red-500', icon: '❗️' },
        warning: { border: 'border-yellow-500', icon: '⚠️' },
        info: { border: 'border-blue-500', icon: 'ℹ️' },
        success: { border: 'border-green-500', icon: '✅' }
    };
    const style = styles[type] || styles.info;

    return `
        <div class="border-l-4 ${style.border} pl-4 py-2">
            <h4 class="font-semibold">${style.icon} ${title}</h4>
            <p class="text-sm text-gray-600">${markdownToHtml(text)}</p>
        </div>
    `;
}

/**
 * Renders the weather widget.
 * @param {object} weather - The weather data object.
 * @param {string} [title] - An optional title for the widget.
 * @returns {string} The HTML string for the weather widget.
 */
function renderWeatherWidget(weather: any, title?: string): string {
    const t = translations[state.lang];
    const widgetTitle = title || t.weatherForecast;
    return `
        <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
            <h3 class="text-xl font-semibold mb-4">${widgetTitle}</h3>
            <div class="flex justify-between items-center mb-4">
                <div>
                    <p class="text-gray-500">${t.today}</p>
                    <p class="text-4xl font-bold">${displayTemp(weather.current.temp)}</p>
                    <p class="text-gray-600">${weather.current.condition}</p>
                </div>
                <div class="text-5xl">${weather.current.icon}</div>
            </div>
            <div class="flex justify-around text-center border-t pt-4">
                ${weather.forecast.map(day => `
                    <div>
                        <p class="font-medium text-sm sm:text-base">${day.day}</p>
                        <p class="text-2xl">${day.icon}</p>
                        <p class="font-semibold">${displayTemp(day.temp)}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/**
 * Renders a line chart using Chart.js.
 * @param {string} canvasId - The ID of the canvas element.
 * @param {string} label - The label for the dataset.
 * @param {number[]} data - The data points for the chart.
 * @param {string} [color='green'] - The color theme for the chart.
 */
function renderLineChart(canvasId: string, label: string, data: number[], color: string = 'green') {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas || !canvas.getContext) return;
    
    // Destroy existing chart instance if it exists
    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
        existingChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const colorMap = {
        green: { bg: 'rgba(74, 222, 128, 0.2)', border: 'rgba(34, 197, 94, 1)' },
        blue: { bg: 'rgba(96, 165, 250, 0.2)', border: 'rgba(59, 130, 246, 1)' },
        purple: { bg: 'rgba(192, 132, 252, 0.2)', border: 'rgba(168, 85, 247, 1)' },
        teal: { bg: 'rgba(45, 212, 191, 0.2)', border: 'rgba(20, 184, 166, 1)' },
        orange: { bg: 'rgba(251, 146, 60, 0.2)', border: 'rgba(249, 115, 22, 1)' },
        lime: { bg: 'rgba(163, 230, 53, 0.2)', border: 'rgba(132, 204, 22, 1)' },
        cyan: { bg: 'rgba(34, 211, 238, 0.2)', border: 'rgba(6, 182, 212, 1)' },
        brown: { bg: 'rgba(161, 98, 7, 0.2)', border: 'rgba(146, 64, 14, 1)' },
    };
    const selectedColor = colorMap[color] || colorMap.green;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => `T-${data.length - 1 - i}`),
            datasets: [{
                label,
                data,
                backgroundColor: selectedColor.bg,
                borderColor: selectedColor.border,
                borderWidth: 2,
                pointRadius: 3,
                tension: 0.3,
                fill: true,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: false },
                x: { display: false }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

/**
 * Renders a bar chart using Chart.js.
 * @param {string} canvasId - The ID of the canvas element.
 * @param {string[]} labels - The labels for the bars.
 * @param {number[]} data - The data points for the bars.
 */
function renderBarChart(canvasId: string, labels: string[], data: number[]) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas || !canvas.getContext) return;

    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
        existingChart.destroy();
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Levels',
                data,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.6)', // Blue for N
                    'rgba(249, 115, 22, 0.6)', // Orange for P
                    'rgba(132, 204, 22, 0.6)', // Lime for K
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(249, 115, 22, 1)',
                    'rgba(132, 204, 22, 1)',
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            scales: {
                x: { beginAtZero: true, max: 100 },
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

/**
 * Renders a card containing a chart.
 * @param {string} title - The title of the card.
 * @param {string} canvasId - The ID for the canvas element.
 * @param {string} tooltipText - The text for the info tooltip.
 * @param {number} [value] - An optional current value to display.
 * @param {string} [valueType] - An optional type for the value (e.g., 'ndvi').
 * @returns {string} The HTML string for the chart card.
 */
function renderChartCard(title: string, canvasId: string, tooltipText: string, value?: number, valueType?: string): string {
    let valueHtml = '';
    if (typeof value !== 'undefined') {
        let statusClass = '';
        if (valueType === 'ndvi' || valueType === 'evi' || valueType === 'gndvi' || valueType === 'ndre') {
            if (value >= 0.7) statusClass = 'text-green-600';
            else if (value >= 0.4) statusClass = 'text-yellow-600';
            else statusClass = 'text-red-600';
        }
        valueHtml = `<p class="text-2xl font-bold ${statusClass}">${value.toFixed(2)}</p>`;
    }

    return `
        <div class="bg-white p-4 rounded-lg shadow-inner">
            <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold text-gray-800">${title}</h4>
                ${renderInfoTooltip(tooltipText)}
            </div>
            ${valueHtml}
            <div class="h-40 mt-2"><canvas id="${canvasId}"></canvas></div>
        </div>
    `;
}

/**
 * Renders a disabled card for a premium feature.
 * @param {string} title - The title of the feature.
 * @param {string} tooltipText - The text for the info tooltip.
 * @returns {string} The HTML string for the disabled card.
 */
function renderDisabledCard(title: string, tooltipText: string): string {
    const t = translations[state.lang];
    return `
        <div class="bg-white p-4 rounded-lg shadow-inner relative">
            <div class="absolute inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
                <div class="text-center p-4">
                    <span class="text-3xl">🔒</span>
                    <p class="font-bold text-gray-700 mt-2">${t.premiumFeature}</p>
                    <button class="upgrade-button-small mt-2">${t.upgradeNow}</button>
                </div>
            </div>
            <div class="opacity-40">
                <div class="flex justify-between items-center mb-2">
                    <h4 class="font-semibold text-gray-800">${title}</h4>
                    ${renderInfoTooltip(tooltipText)}
                </div>
                <div class="h-40 mt-2 bg-gray-200 rounded-md"></div>
            </div>
        </div>
    `;
}

/**
 * Displays a toast notification.
 * @param {string} message - The message to display.
 * @param {'success' | 'error' | 'info'} type - The type of toast.
 */
function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
    };
    
    toast.className = `toast-item ${colors[type]}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

/**
 * Updates the welcome message in the header.
 */
function updateWelcomeMessage() {
    if (welcomeMessage && state.currentUser) {
        const t = translations[state.lang];
        const nameParts = state.currentUser.name.split(' ');
        const firstName = nameParts[0];
        welcomeMessage.innerHTML = `<span class="hidden sm:inline">${t.welcome}, </span> ${firstName}`;
    }
}

// --- AUTHENTICATION ---

/**
 * Hides the app and shows the auth screen.
 */
function showAuthView() {
    authSection.classList.remove('hidden');
    appSection.classList.add('hidden');
}

/**
 * Hides the auth screen and shows the main app.
 */
function showAppView() {
    authSection.classList.add('hidden');
    appSection.classList.remove('hidden');
}

/**
 * Sets the current authentication view ('login', 'register', or 'forgot') and re-renders.
 * @param {'login' | 'register' | 'forgot'} view - The view to switch to.
 */
function setAuthView(view) {
    state.authView = view;
    renderAuth();
}

/**
 * Renders the login, register, or forgot password form inside the auth container.
 */
function renderAuth() {
    const t = translations[state.lang];
    const isLogin = state.authView === 'login';
    const isForgot = state.authView === 'forgot';

    let formHtml;

    if (isForgot) {
        formHtml = `
            <div class="text-center">
                <h1 class="text-2xl font-bold text-green-700">${t.resetPasswordTitle}</h1>
                <p class="text-gray-600 mt-2">${t.resetPasswordSubtitle}</p>
            </div>
            <form id="forgot-password-form" class="space-y-4">
                <div>
                    <label for="email" class="block text-sm font-medium text-gray-700">${t.emailLabel}</label>
                    <input type="email" id="email" name="email" required autocomplete="email" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                </div>
                <button type="submit" class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                    ${t.sendResetLink}
                </button>
            </form>
            <div class="text-center text-sm">
                <button id="back-to-login" class="font-medium text-green-600 hover:text-green-500">${t.backToLogin}</button>
            </div>
        `;
    } else { // Handle both login and register
        formHtml = `
            <div class="text-center">
                <h1 class="text-3xl font-bold text-green-700">${t.appTitle}</h1>
                <p class="text-gray-600">${t.appSubtitle}</p>
            </div>
            <form id="auth-form" class="space-y-4">
                ${isLogin ? '' : `
                    <div>
                        <label for="full-name" class="block text-sm font-medium text-gray-700">${t.fullNameLabel}</label>
                        <input type="text" id="full-name" name="full-name" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    </div>
                `}
                <div>
                    <label for="email" class="block text-sm font-medium text-gray-700">${t.emailLabel}</label>
                    <input type="email" id="email" name="email" required autocomplete="email" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                </div>
                <div>
                    <div class="flex justify-between items-center">
                        <label for="password" class="block text-sm font-medium text-gray-700">${t.passwordLabel}</label>
                        ${isLogin ? `<button type="button" id="forgot-password-link" class="text-sm font-medium text-green-600 hover:text-green-500">${t.forgotPassword}</button>` : ''}
                    </div>
                    <input type="password" id="password" name="password" required autocomplete="${isLogin ? 'current-password' : 'new-password'}" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                </div>
                ${isLogin ? '' : `
                    <div>
                        <label for="confirm-password" class="block text-sm font-medium text-gray-700">${t.confirmPasswordLabel}</label>
                        <input type="password" id="confirm-password" name="confirm-password" required autocomplete="new-password" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    </div>
                `}
                <button type="submit" class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                    ${isLogin ? t.login : t.register}
                </button>
            </form>
            <div class="text-center text-sm">
                <span>${isLogin ? t.registerPrompt : t.loginPrompt}</span>
                <button id="switch-auth-view" class="font-medium text-green-600 hover:text-green-500">${isLogin ? t.registerLink : t.loginLink}</button>
            </div>
        `;
    }

    authContainer.innerHTML = formHtml;

    // Add event listeners based on the view
    if (isForgot) {
        document.getElementById('forgot-password-form').addEventListener('submit', handleForgotPassword);
        document.getElementById('back-to-login').addEventListener('click', () => setAuthView('login'));
    } else {
        document.getElementById('auth-form').addEventListener('submit', isLogin ? handleLogin : handleRegister);
        document.getElementById('switch-auth-view').addEventListener('click', () => setAuthView(isLogin ? 'register' : 'login'));
        if (isLogin) {
            document.getElementById('forgot-password-link').addEventListener('click', () => setAuthView('forgot'));
        }
        if (!isLogin) { // This is for register view
            const fullNameInput = document.getElementById('full-name') as HTMLInputElement;
            if (fullNameInput) {
                fullNameInput.addEventListener('input', (e) => {
                    const input = e.target as HTMLInputElement;
                    input.value = input.value.replace(/[0-9]/g, '');
                });
            }
        }
    }
}


/**
 * Handles the forgot password form submission.
 * @param {Event} e The form submission event.
 */
function handleForgotPassword(e) {
    e.preventDefault();
    const t = translations[state.lang];
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.toLowerCase();

    // In a real app, this would trigger an API call. Here, we just simulate it.
    // We show the toast regardless of whether the email exists for security reasons.
    console.log(`SIMULATING PASSWORD RESET for email: ${email}`);
    showToast(t.authMessages.resetLinkSent, 'success');
    
    // Switch back to the login view
    setAuthView('login');
}

/**
 * Handles the login form submission.
 * @param {Event} e The form submission event.
 */
function handleLogin(e) {
    e.preventDefault();
    const t = translations[state.lang];
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.toLowerCase();
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    const user = allUsers[email];
    if (user && user.passwordHash === hashPassword(password)) {
        state.currentUser = user;
        state.currentUserEmail = email;
        state.isAdmin = !!user.role && user.role === 'admin';
        saveAppData();
        initializeAppForUser();
    } else {
        showToast(t.authMessages.invalidCredentials, 'error');
    }
}

/**
 * Handles the registration form submission.
 * @param {Event} e The form submission event.
 */
function handleRegister(e) {
    e.preventDefault();
    const t = translations[state.lang];
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('full-name') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.toLowerCase();
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;
    const confirmPassword = (form.elements.namedItem('confirm-password') as HTMLInputElement).value;

    // --- Validation ---
    if (!name.trim()) {
        showToast(t.authMessages.nameRequired, 'error');
        return;
    }
    // More specific name validation: allows letters (including unicode for Arabic) and spaces.
    const nameRegex = /^[\p{L}\s'-]+$/u;
    if (!nameRegex.test(name.trim())) {
        showToast(t.authMessages.nameInvalid, 'error');
        return;
    }
    if (allUsers[email]) {
        showToast(t.authMessages.emailInUse, 'error');
        return;
    }
    if (password !== confirmPassword) {
        showToast(t.authMessages.passwordMismatch, 'error');
        return;
    }
    // Simplified password regex: at least 8 characters and one number.
    const passwordRegex = /^(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
        showToast(t.authMessages.passwordInvalid, 'error');
        return;
    }

    // --- Create new user ---
    const newUser = {
        name: name.trim(),
        passwordHash: hashPassword(password),
        plan: 'Free', // All new users start on the Free plan
        planExpiryDate: null,
        trialAvailable: true,
        trialExpiryDate: null,
        bio: '',
        preferredUnits: 'metric',
        fields: []
    };

    allUsers[email] = newUser;
    state.currentUser = newUser;
    state.currentUserEmail = email;
    state.isAdmin = false;
    saveAppData();
    
    showToast(t.authMessages.registrationSuccess, 'success');
    initializeAppForUser();
}

// --- EVENT HANDLERS & ACTIONS ---

/**
 * Toggles the visibility of replies for a community post.
 * @param {number} postId - The ID of the post.
 */
function handleToggleReplies(postId: number) {
    state.communitySelectedPostId = state.communitySelectedPostId === postId ? null : postId;
    updateCurrentUserSetting('lastCommunitySelectedPostId', state.communitySelectedPostId);
    renderView();
}

/**
 * Initiates editing mode for a post or reply.
 * @param {string} type - 'post' or 'reply'.
 * @param {number} id - The ID of the item to edit.
 * @param {string} content - The current content of the item.
 */
function handleStartEdit(type: string, id: number, content: string) {
    state.editingContent = { type, id };
    state.editText = content;
    renderView();
}

/**
 * Cancels the current editing action.
 */
function handleCancelEdit() {
    state.editingContent = { type: null, id: null };
    state.editText = '';
    renderView();
}

/**
 * Handles saving an edited post or reply.
 * @param {HTMLFormElement} form - The form element containing the edit.
 */
function handleSaveEdit(form: HTMLFormElement) {
    const newContent = (form.querySelector('textarea') as HTMLTextAreaElement).value;
    const { type, id } = state.editingContent;

    if (type === 'post') {
        const post = allPosts.find(p => p.id === id);
        if (post) post.content = newContent;
    } else if (type === 'reply') {
        for (const post of allPosts) {
            const reply = post.replies.find(r => r.id === id);
            if (reply) {
                reply.content = newContent;
                break;
            }
        }
    }
    
    saveAppData();
    handleCancelEdit(); // This will also trigger a re-render
}


/**
 * Handles submitting a new reply to a post.
 * @param {HTMLFormElement} form - The reply form element.
 */
function handleReplySubmit(form: HTMLFormElement) {
    const postId = parseInt(form.dataset.postId, 10);
    const content = (form.querySelector('textarea[name="reply-content"]') as HTMLTextAreaElement).value;
    
    if (!content.trim()) return;

    const post = allPosts.find(p => p.id === postId);
    if (post) {
        const newReply = {
            id: Date.now(),
            author: state.currentUser.name,
            content,
            timestamp: new Date()
        };
        post.replies.push(newReply);
        saveAppData();
        renderView();
    }
}


/**
 * Shows the modal for creating a new community post.
 */
function showNewPostModal() {
    newPostModal.classList.remove('hidden');
    // Prefill fields if needed, or clear them
    (document.getElementById('post-title') as HTMLInputElement).value = '';
    (document.getElementById('post-content') as HTMLTextAreaElement).value = '';
}

/**
 * Simulates refreshing all field data.
 */
async function handleRefreshData() {
    if (state.isRefreshing) return;

    state.isRefreshing = true;
    renderView(); // Re-render to show loading state

    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay

    // Simulate data changes
    state.currentUser.fields.forEach(field => {
        // Randomly update NDVI
        const ndviChange = (Math.random() - 0.5) * 0.1;
        field.ndvi = Math.max(0.1, Math.min(0.9, field.ndvi + ndviChange));
        field.ndviHistory.shift();
        field.ndviHistory.push(parseFloat(field.ndvi.toFixed(2)));

        // Randomly update moisture
        const moistureChange = (Math.random() - 0.5) * 10;
        const lastMoisture = field.moistureHistory[field.moistureHistory.length - 1];
        const newMoisture = Math.max(10, Math.min(90, lastMoisture + moistureChange));
        field.moistureHistory.shift();
        field.moistureHistory.push(Math.round(newMoisture));

        // Invalidate AI cache for this field
        Object.keys(state.aiAnalysisCache).forEach(key => {
            if (key.startsWith(`${field.id}-`)) {
                delete state.aiAnalysisCache[key];
            }
        });
    });

    saveAppData();
    state.isRefreshing = false;
    renderView(); // Re-render with new data
}

/**
 * Creates a complete new field object with mocked initial data.
 * @param {object} formData - Data collected from the add/edit field form.
 * @returns {object} A complete field object.
 */
function createNewFieldObject(formData) {
    const newId = Date.now();
    // Generate some plausible random initial data
    const initialNdvi = 0.5 + (Math.random() - 0.5) * 0.2;
    const initialMoisture = 50 + (Math.random() - 0.5) * 20;
    const initialYield = 1.5 + (Math.random() - 0.5) * 0.5;

    return {
        id: newId,
        name: formData.name,
        size: formData.size,
        crop: formData.crop,
        location: formData.location, // center of polygon
        boundary: formData.boundary,
        irrigation: formData.irrigation,
        plantingDate: formData.plantingDate,
        // Mock initial historical and sensor data
        ndvi: parseFloat(initialNdvi.toFixed(2)),
        yield: parseFloat(initialYield.toFixed(2)),
        waterSaved: 0,
        carbonSaved: 0,
        ndviHistory: Array(7).fill(0).map((_, i) => parseFloat((initialNdvi - (7 - i) * 0.01).toFixed(2))),
        moistureHistory: Array(7).fill(0).map((_, i) => Math.round(initialMoisture - (7 - i) * 1.5)),
        yieldHistory: Array(7).fill(0).map((_, i) => parseFloat((initialYield - (7 - i) * 0.05).toFixed(2))),
        weather: { /* Mock weather */
            current: { temp: 28 + Math.random() * 5, condition: 'Sunny', icon: '☀️', precipitation: 0, wind: 15 },
            forecast: [
                { day: 'Tomorrow', temp: 31, icon: '☀️' },
                { day: 'Fri', temp: 32, icon: '☀️' },
                { day: 'Sat', temp: 30, icon: '⛅' }
            ]
        },
        npkLevels: [60 + Math.random() * 20, 55 + Math.random() * 20, 65 + Math.random() * 20],
        // Mock premium indices
        evi: initialNdvi - 0.1,
        gci: 7.0 + Math.random() * 2,
        ndre: initialNdvi - 0.15,
        gndvi: initialNdvi - 0.05,
        ndwi: 0.2 + Math.random() * 0.2,
        msi: 1.1 - Math.random() * 0.3,
        eviHistory: Array(7).fill(0).map((_, i) => parseFloat((initialNdvi - 0.1 - (7 - i) * 0.01).toFixed(2))),
        gciHistory: Array(7).fill(0).map((_, i) => parseFloat((7.0 - (7 - i) * 0.1).toFixed(2))),
        ndreHistory: Array(7).fill(0).map((_, i) => parseFloat((initialNdvi - 0.15 - (7 - i) * 0.01).toFixed(2))),
        gndviHistory: Array(7).fill(0).map((_, i) => parseFloat((initialNdvi - 0.05 - (7 - i) * 0.01).toFixed(2))),
        ndwiHistory: Array(7).fill(0).map((_, i) => parseFloat((0.2 - (7 - i) * 0.01).toFixed(2))),
        msiHistory: Array(7).fill(0).map((_, i) => parseFloat((1.1 + (7 - i) * 0.02).toFixed(2))),
    };
}


/**
 * Handles the submission of the add/edit field form.
 * @param {Event} e - The form submission event.
 * @param {object} [fieldToEdit] - The field object if in edit mode.
 */
function handleAddOrEditFieldSubmit(e, fieldToEdit) {
    e.preventDefault();
    const t = translations[state.lang];
    const form = e.target as HTMLFormElement;
    const saveButton = form.querySelector('button[type="submit"]');

    // --- Collect form data ---
    const fieldName = (document.getElementById('field-name-input') as HTMLInputElement).value.trim();
    const fieldSize = parseFloat((document.getElementById('field-size-input') as HTMLInputElement).value);
    const cropType = (document.getElementById('crop-type-select') as HTMLSelectElement).value;
    const plantingDate = (document.getElementById('planting-date-input') as HTMLInputElement).value;
    const irrigationType = (document.getElementById('irrigation-type-select') as HTMLSelectElement).value;

    // --- Validation ---
    if (!fieldName) {
        showToast(t.fieldNameRequired, 'error');
        return;
    }
    if (!/^[a-zA-Z0-9\s]+$/.test(fieldName)) {
        showToast(t.fieldNameInvalid, 'error');
        return;
    }
    if (isNaN(fieldSize) || fieldSize <= 0) {
        showToast(t.drawBoundaryPrompt, 'error');
        return;
    }
    if (!cropType) {
        showToast('Please select a crop type.', 'error');
        return;
    }
    if (!plantingDate) {
        showToast('Please select a planting date.', 'error');
        return;
    }
    if (!newFieldBoundary && !fieldToEdit) {
        showToast(t.drawBoundaryPrompt, 'error');
        return;
    }

    const fieldData = {
        name: fieldName,
        size: fieldSize,
        crop: cropType,
        plantingDate,
        irrigation: irrigationType,
        boundary: newFieldBoundary || fieldToEdit.boundary,
        location: L.polygon(newFieldBoundary || fieldToEdit.boundary).getBounds().getCenter()
    };

    if (fieldToEdit) {
        // --- Edit existing field ---
        const fieldIndex = state.currentUser.fields.findIndex(f => f.id === fieldToEdit.id);
        if (fieldIndex > -1) {
            const updatedField = { ...state.currentUser.fields[fieldIndex], ...fieldData };
            state.currentUser.fields[fieldIndex] = updatedField;
            showToast('Field updated successfully.', 'success');
        }
    } else {
        // --- Add new field ---
        const newField = createNewFieldObject(fieldData);
        state.currentUser.fields.push(newField);
        state.selectedFieldId = newField.id; // Select the new field immediately
        showToast('Field added successfully.', 'success');
    }

    saveAppData();
    closeAddFieldModal();
    renderView(); // Re-render the 'fields' view
}


/**
 * Shows the modal for adding or editing a field.
 * @param {object} [fieldToEdit] - If provided, the modal will be in edit mode.
 */
function showAddFieldModal(fieldToEdit?: any) {
    const t = translations[state.lang];
    const isEdit = !!fieldToEdit;
    newFieldBoundary = null; // Reset boundary on modal open

    // Check if user on free plan can add a field
    const isFreeUser = state.currentUser.plan === 'Free' && !isTrialActive();
    if (!isEdit && isFreeUser && state.currentUser.fields.length >= 1) {
        showToast(t.authMessages.fieldLimitError, 'error');
        return;
    }

    const modalTitle = isEdit ? t.editFieldModalTitle : t.addFieldModalTitle;
    const saveButtonText = isEdit ? t.saveChanges : t.saveField;

    const cropOptions = Object.entries(t.cropTypes).map(([key, value]) =>
        `<option value="${value}" ${fieldToEdit?.crop === value ? 'selected' : ''}>${value}</option>`
    ).join('');
    
    // Simple list of irrigation types
    const irrigationOptions = ['Drip', 'Sprinkler', 'Flood', 'Center Pivot'].map(type => 
        `<option value="${type}" ${fieldToEdit?.irrigation === type ? 'selected' : ''}>${type}</option>`
    ).join('');

    addFieldModal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl w-full max-w-lg lg:max-w-4xl max-h-[90vh] overflow-y-auto relative">
            <div class="p-4 sm:p-6 border-b">
                <h3 class="text-xl font-semibold">${modalTitle}</h3>
            </div>
            <form id="add-field-form" class="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 sm:p-6">
                <!-- Left Column: Form Fields -->
                <div class="space-y-4">
                    <div>
                        <label for="field-name-input" class="block text-sm font-medium text-gray-700">${t.fieldName}</label>
                        <input type="text" id="field-name-input" class="mt-1 modal-input" value="${fieldToEdit?.name || ''}" required>
                    </div>
                    <div>
                        <label for="crop-type-select" class="block text-sm font-medium text-gray-700">${t.cropType}</label>
                        <select id="crop-type-select" class="mt-1 modal-input" required>
                            <option value="" disabled ${!fieldToEdit ? 'selected' : ''}>${t.selectCrop}</option>
                            ${cropOptions}
                        </select>
                    </div>
                    <div>
                        <label for="planting-date-input" class="block text-sm font-medium text-gray-700">${t.plantingDate}</label>
                        <input type="date" id="planting-date-input" class="mt-1 modal-input" value="${fieldToEdit?.plantingDate || new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <div>
                        <label for="irrigation-type-select" class="block text-sm font-medium text-gray-700">${t.irrigationType}</label>
                        <select id="irrigation-type-select" class="mt-1 modal-input" required>
                            ${irrigationOptions}
                        </select>
                    </div>
                    <div>
                        <label for="field-size-input" class="block text-sm font-medium text-gray-700">${t.fieldSize} (${t.fieldDetails.feddanUnit})</label>
                        <input type="text" id="field-size-input" class="mt-1 modal-input bg-gray-100" value="${fieldToEdit?.size || ''}" readonly placeholder="${t.drawBoundaryPrompt}">
                    </div>
                </div>

                <!-- Right Column: Map -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">${t.selectFieldLocation}</label>
                    <div id="modal-map-container" class="w-full h-64 bg-gray-200 rounded-md"></div>
                    <div class="flex flex-wrap justify-between items-center mt-2 gap-2">
                        <div class="space-x-2 rtl:space-x-reverse">
                             <button type="button" id="detect-location-btn" class="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">${t.detectLocation}</button>
                             <button type="button" id="clear-drawing-btn" class="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">${t.clearDrawing}</button>
                        </div>
                        <div id="map-validation-message" class="text-xs text-right"></div>
                    </div>
                </div>
            </form>
            <div class="p-4 sm:p-6 border-t flex justify-end space-x-3 rtl:space-x-reverse">
                <button id="cancel-modal-btn" type="button" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">${t.cancel}</button>
                <button id="save-field-btn" type="submit" form="add-field-form" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-wait" disabled>${saveButtonText}</button>
            </div>
        </div>
    `;
    
    addFieldModal.classList.remove('hidden');
    addFieldModal.classList.add('flex');

    const mapContainer = document.getElementById('modal-map-container');
    // FIX: Cast saveButton to HTMLButtonElement to access the disabled property.
    const saveButton = document.getElementById('save-field-btn') as HTMLButtonElement;
    const validationMessageEl = document.getElementById('map-validation-message');

    // --- Initialize Map ---
    setTimeout(() => {
        try {
            if (modalMapInstance) {
                modalMapInstance.remove();
            }
            modalMapInstance = L.map(mapContainer).setView([26.8206, 30.8025], 6); // Center of Egypt
            
            // Create a pane for labels to ensure they appear on top of polygons and satellite imagery
            modalMapInstance.createPane('labels');
            modalMapInstance.getPane('labels').style.zIndex = 650;
            modalMapInstance.getPane('labels').style.pointerEvents = 'none';

            // Add the satellite imagery base layer
            L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri'
            }).addTo(modalMapInstance);

            // Add the labels layer on top, in its own pane
            L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Labels &copy; Esri',
                pane: 'labels'
            }).addTo(modalMapInstance);

            drawnItems = new L.FeatureGroup();
            modalMapInstance.addLayer(drawnItems);

            if (isEdit && fieldToEdit.boundary) {
                const polygon = L.polygon(fieldToEdit.boundary).addTo(drawnItems);
                modalMapInstance.fitBounds(polygon.getBounds());
                saveButton.disabled = false;
            }

            const drawControl = new L.Control.Draw({
                edit: { featureGroup: drawnItems, remove: true },
                draw: {
                    polygon: {
                        allowIntersection: false,
                        shapeOptions: { color: '#2E7D32' }
                    },
                    polyline: false, marker: false, circle: false, rectangle: false, circlemarker: false
                }
            });
            modalMapInstance.addControl(drawControl);

            modalMapInstance.on(L.Draw.Event.CREATED, (event) => {
                const layer = event.layer;
                drawnItems.clearLayers();
                drawnItems.addLayer(layer);
                
                const geoJSON = layer.toGeoJSON();
                newFieldBoundary = geoJSON.geometry.coordinates[0].map(p => [p[1], p[0]]); // Leaflet uses [lng, lat], we want [lat, lng]

                const areaMeters = L.GeometryUtil.geodesicArea(layer.getLatLngs()[0]);
                const areaFeddan = areaMeters / 4200.83;
                (document.getElementById('field-size-input') as HTMLInputElement).value = areaFeddan.toFixed(2);
                
                // --- Plan Limit Validation ---
                const freePlanLimit = 5; // feddans
                if (isFreeUser && areaFeddan > freePlanLimit) {
                    const errorMsg = t.planLimitError
                        .replace('{size}', `<strong>${areaFeddan.toFixed(1)}</strong>`)
                        .replace('{limit}', `<strong>${freePlanLimit}</strong>`);
                    validationMessageEl.innerHTML = `<span class="text-red-600 font-semibold">${errorMsg} <button class="upgrade-button-small">${t.upgradePlan}</button></span>`;
                    saveButton.disabled = true;
                    return;
                }

                // --- AI Land Validation ---
                saveButton.disabled = true;
                validationMessageEl.innerHTML = `<span class="text-blue-600">${t.analyzingData}</span>`;
                if(landValidationDebounceTimer) clearTimeout(landValidationDebounceTimer);
                
                landValidationDebounceTimer = setTimeout(() => {
                    getAILandValidation(newFieldBoundary, state.lang).then(result => {
                        if (result.startsWith('VALID')) {
                            validationMessageEl.innerHTML = `<span class="text-green-600 font-semibold">✅ Valid Farmland</span>`;
                            saveButton.disabled = false;
                        } else if (result.startsWith('INVALID:')) {
                            const reason = result.replace('INVALID:', '').trim();
                            validationMessageEl.innerHTML = `<span class="text-red-600 font-semibold">❌ ${t.aiLandValidationError} (${reason})</span>`;
                            saveButton.disabled = true;
                        } else {
                            validationMessageEl.innerHTML = `<span class="text-yellow-600">${t.aiError}</span>`;
                            saveButton.disabled = false; // Allow manual override if AI fails
                        }
                    });
                }, 500);
            });

        } catch (e) {
            console.error(t.mapLoadError, e);
            mapContainer.innerHTML = `<p class="p-4 text-center text-red-500">${t.mapLoadError}</p>`;
        }
    }, 100);

    // --- Event Listeners ---
    document.getElementById('add-field-form').addEventListener('submit', (e) => handleAddOrEditFieldSubmit(e, fieldToEdit));
    document.getElementById('cancel-modal-btn').addEventListener('click', closeAddFieldModal);
    document.getElementById('detect-location-btn').addEventListener('click', () => {
         if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(position => {
                const { latitude, longitude } = position.coords;
                modalMapInstance.setView([latitude, longitude], 15);
            }, () => showToast(t.geolocationError, 'error'));
        } else {
            showToast(t.geolocationNotSupported, 'error');
        }
    });
     document.getElementById('clear-drawing-btn').addEventListener('click', () => {
        drawnItems.clearLayers();
        newFieldBoundary = null;
        (document.getElementById('field-size-input') as HTMLInputElement).value = '';
        validationMessageEl.innerHTML = '';
        saveButton.disabled = true;
    });
}

function closeAddFieldModal() {
    if (modalMapInstance) {
        modalMapInstance.remove();
        modalMapInstance = null;
    }
    addFieldModal.classList.add('hidden');
    addFieldModal.classList.remove('flex');
    addFieldModal.innerHTML = ''; // Clean up
}


/**
 * Handles clicking the 'Edit Field' button.
 */
function handleEditField() {
    const field = state.currentUser.fields.find(f => f.id === state.selectedFieldId);
    if (field) {
        state.editingFieldId = field.id;
        showAddFieldModal(field);
    }
}

/**
 * Handles clicking the 'Delete Field' button.
 */
function handleDeleteField() {
    const field = state.currentUser.fields.find(f => f.id === state.selectedFieldId);
    if (field) {
        confirmationModal.classList.remove('hidden');
        // The rest of the logic is likely handled by event listeners on the confirmation modal
    }
}

/**
 * Handles selecting a field from the list in the 'My Fields' view.
 * @param {Event} e - The click event.
 */
function handleFieldSelect(e: Event) {
    const target = e.currentTarget as HTMLElement;
    const fieldId = parseInt(target.dataset.fieldId, 10);
    if (!isNaN(fieldId)) {
        state.selectedFieldId = fieldId;
        updateCurrentUserSetting('lastSelectedFieldId', fieldId);
        renderView();
    }
}


/**
 * Handles selecting a field from the dropdown in the 'Reports' view.
 * @param {Event} e - The change event.
 */
function handleReportFieldSelect(e: Event) {
    const target = e.target as HTMLSelectElement;
    const fieldId = parseInt(target.value, 10);
    if (!isNaN(fieldId)) {
        state.reportSelectedFieldId = fieldId;
        updateCurrentUserSetting('lastReportSelectedFieldId', fieldId);
        renderView();
    }
}

/**
 * Handles downloading the report as a PDF.
 */
function handleDownloadPDF() {
    // This is a complex feature. We'll just log it for now.
    const field = state.currentUser.fields.find(f => f.id === state.reportSelectedFieldId);
    if(field) {
        console.log(`Printing PDF for field: ${field.name}`);
        showToast('PDF download initiated.', 'info');
        window.print();
    }
}

/**
 * Handles downloading the report as a CSV.
 */
function handleDownloadCSV() {
    // This is also complex. Mocking the functionality.
    const field = state.currentUser.fields.find(f => f.id === state.reportSelectedFieldId);
    if(field) {
        const headers = ['Metric', ...field.ndviHistory.map((_, i) => `Day ${i + 1}`)];
        const rows = [
            ['NDVI', ...field.ndviHistory],
            ['Soil Moisture', ...field.moistureHistory],
            ['Yield Potential', ...field.yieldHistory],
        ];

        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${field.name.replace(/ /g, '_')}_report.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('CSV download complete.', 'success');
    }
}

// --- RENDER FUNCTIONS ---

/**
 * Generates a descriptive analysis and recommendations for a single field using the Gemini AI.
 * Implements a caching mechanism to avoid repeated API calls.
 * @param {object} field - The field data object.
 * @param {string} lang - The current language ('en' or 'ar').
 * @returns {Promise<string>} A promise that resolves to the AI-generated text or a specific error message.
 */
async function getAIFieldAnalysis(field, lang) {
    const t = translations[lang];
    const cacheKey = `${field.id}-${lang}-${state.currentUser.preferredUnits}`;
    const cachedItem = state.aiAnalysisCache[cacheKey];

    // Return cached data if it's fresh
    if (cachedItem && (Date.now() - cachedItem.timestamp < AI_ANALYSIS_CACHE_DURATION_MS)) {
        return cachedItem.analysis;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const language = lang === 'ar' ? 'Arabic' : 'English';
    const cropAge = calculateCropAge(field.plantingDate);

    const prompt = `
        You are an expert agricultural AI assistant named "Agri-Optimize".
        Your goal is to provide a concise, insightful analysis of a farm field's current status and offer actionable advice to the farmer.
        Analyze the provided data and generate a descriptive summary in 1-2 well-structured paragraphs.

        Your analysis MUST follow these instructions:
        - Start with a general assessment of the field's health, considering its age.
        - Mention any potential issues or positive trends based on the data history (NDVI, moisture, yield).
        - Provide one or two clear, actionable recommendations. **Crucially, these recommendations must be tailored to the crop's specific growth stage, which you can infer from its age.** For example, a young crop in the vegetative stage might need advice on nitrogen application, while a mature crop nearing harvest might need advice on irrigation reduction or pest management.
        - Use markdown to **bold** key terms, metrics, and recommendations for better readability.
        - Your tone should be helpful, professional, and encouraging.
        - IMPORTANT: Respond exclusively in ${language}.

        Field Data:
        - Field Name: ${field.name}
        - Crop Type: ${field.crop}
        - Crop Age: ${cropAge} days
        - Size: ${displaySize(field.size)}
        - Current NDVI (Plant Health): ${field.ndvi.toFixed(2)}. (Recent 7 readings: ${field.ndviHistory.join(', ')})
        - Current Soil Moisture: ${field.moistureHistory[field.moistureHistory.length - 1]}%. (Recent 7 readings: ${field.moistureHistory.join(', ')})
        - NPK Levels (Nitrogen, Phosphorus, Potassium): N: ${field.npkLevels[0]}, P: ${field.npkLevels[1]}, K: ${field.npkLevels[2]}
        - Current Weather: ${displayTemp(field.weather.current.temp)}, ${field.weather.current.condition}
        - Weather Forecast (next 3 days): ${field.weather.forecast.map(f => `${f.day}: ${displayTemp(f.temp)}`).join(', ')}
        - Yield History (Recent 7 readings): ${field.yieldHistory.join(', ')}

        Now, provide your analysis.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const analysisText = response.text;
        
        // Cache the successful response
        state.aiAnalysisCache[cacheKey] = {
            analysis: analysisText,
            timestamp: Date.now()
        };
        return analysisText;

    } catch (error) {
        console.warn("Gemini API call failed:", error);
        
        const errorMessage = error.toString();
        // Handle rate limiting specifically
        if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
            const userFriendlyError = lang === 'ar' 
                ? "خدمة التحليل الذكي غير متاحة مؤقتًا بسبب كثرة الطلبات. يرجى المحاولة مرة أخرى لاحقًا."
                : "The AI analysis service is temporarily unavailable due to high demand. Please try again later.";
            
            // Return a prefixed error message for the UI to handle
            return `RATE_LIMIT_ERROR:${userFriendlyError}`;
        }

        // For all other errors, throw to be caught by the caller
        throw new Error("Failed to generate AI analysis.");
    }
}

/**
 * Simulates analyzing satellite imagery for a given boundary to validate if it's agricultural land.
 * @param {any[]} boundary - An array of [lat, lng] coordinates.
 * @param {string} lang - The current language ('en' or 'ar').
 * @returns {Promise<string>} A promise resolving to "VALID", "INVALID: [reason]", "RATE_LIMIT_ERROR", or "API_ERROR".
 */
async function getAILandValidation(boundary: any[], lang: string): Promise<string> {
    // Simulate different land types based on the center of the drawn polygon.
    // This is a stand-in for actual image analysis.
    const centerLat = boundary.reduce((sum, p) => sum + p[0], 0) / boundary.length;
    const centerLng = boundary.reduce((sum, p) => sum + p[1], 0) / boundary.length;

    let simulatedLandType: string;
    // Giza Pyramids Plateau (unfarmable)
    if (centerLat > 29.974 && centerLat < 29.980 && centerLng > 31.130 && centerLng < 31.137) {
        simulatedLandType = "a sandy, arid plateau with historical structures";
    }
    // Nile River (unfarmable)
    else if (centerLat > 29.99 && centerLat < 30.05 && centerLng > 31.23 && centerLng < 31.24) {
        simulatedLandType = "a wide body of water, appearing to be the Nile River";
    }
    // New Cairo (urban, unfarmable)
    else if (centerLat > 30.02 && centerLat < 30.06 && centerLng > 31.45 && centerLng < 31.50) {
        simulatedLandType = "a dense urban area with buildings, roads, and infrastructure";
    }
    // Typical Nile Delta farmland (valid)
    else {
        simulatedLandType = "a lush green agricultural field with visible crop rows";
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const language = lang === 'ar' ? 'Arabic' : 'English';

    const prompt = `
        You are a satellite imagery analysis AI for an agricultural application.
        The system has analyzed a plot of land in Egypt and described it as follows: "${simulatedLandType}".

        Based ONLY on this description, is this a valid, active agricultural area suitable for farming?
        - If yes, respond ONLY with the word "VALID".
        - If no, respond with "INVALID" followed by a colon and a very brief reason. The reason must be in ${language}.
        Example responses: "VALID", "INVALID: The area is a body of water.", "INVALID: The area contains buildings and roads."
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.warn("Gemini AI Land Validation Failed:", error);
        const errorMessage = error.toString();
        if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
            return "RATE_LIMIT_ERROR";
        }
        return "API_ERROR";
    }
}


function getAIRecommendations(field) {
    const t = translations[state.lang];
    const { weather, moistureHistory, npkLevels } = field;
    const recommendations = [];
    
    // Get full analytics data, including irrigation and yield prediction
    const analyticsData = getWaterAndFootprintData(field);

    // --- 1. Irrigation Recommendation ---
    const latestMoisture = moistureHistory[moistureHistory.length - 1];
    const temp = weather.current.temp;
    const nextRain = weather.forecast.find(day => (day.precipitation || 0) > 30 || day.icon === '🌧️');

    if (latestMoisture < 35 && !nextRain) {
        recommendations.push({ 
            title: '❗ Critical Irrigation Alert', 
            text: `Soil moisture is critically low (${latestMoisture}%) with no significant rain expected. Immediate irrigation is required to prevent crop stress. Apply ${analyticsData.nextIrrigationAmount} L/m².`, 
            type: 'critical' 
        });
    } else if (analyticsData.daysUntilNextIrrigation <= 2) {
        recommendations.push({ 
            title: '💧 Irrigation Advisory', 
            text: `Irrigation is scheduled for ${analyticsData.nextIrrigationDate}. High temperatures (${displayTemp(temp)}) are increasing evaporation. Irrigate early in the morning to minimize water loss.`, 
            type: 'info' 
        });
    } else if (nextRain) {
        recommendations.push({ 
            title: '💧 Irrigation Plan', 
            text: `Rain is expected on ${nextRain.day}. The system has automatically postponed irrigation to conserve water. Monitor moisture levels after the rain.`, 
            type: 'info' 
        });
    } else if (latestMoisture > 70) {
        recommendations.push({
            title: '💧 Soil Saturated',
            text: `Soil moisture is high (${latestMoisture}%). No irrigation needed. Overwatering can lead to root issues.`,
            type: 'info'
        });
    }

    // --- 2. Fertilizer Recommendation (Premium) ---
    if (isPremiumOrTrial() && npkLevels) {
        const [n, p, k] = npkLevels;
        const rainForecast = field.weather.forecast.find(f => (f.precipitation || 0) > 20 || f.icon === '🌧️');
        const rainMessage = rainForecast ? `With rain expected on ${rainForecast.day}, it's an ideal time for application to improve nutrient absorption.` : 'Apply before your next scheduled irrigation cycle.';
        
        const deficiencies = [
            { name: 'Nitrogen', symbol: 'N', value: n, threshold: 70, benefit: 'leafy growth', fertilizer: 'Urea (46-0-0)' },
            { name: 'Phosphorus', symbol: 'P', value: p, threshold: 60, benefit: 'root development and flowering', fertilizer: 'DAP (18-46-0)' },
            { name: 'Potassium', symbol: 'K', value: k, threshold: 65, benefit: 'fruit quality and disease resistance', fertilizer: 'Potassium Sulfate (0-0-50)' }
        ].filter(nutrient => nutrient.value < nutrient.threshold)
         .sort((a, b) => (a.value / a.threshold) - (b.value / b.threshold)); // Sort by severity

        if (deficiencies.length > 0) {
            const mostDeficient = deficiencies[0];
            let fertilizerText = `Analysis indicates your ${mostDeficient.name} (${mostDeficient.symbol}) level is low at ${mostDeficient.value}. To improve ${mostDeficient.benefit}, an application of ${mostDeficient.fertilizer} is recommended. ${rainMessage}`;
            recommendations.push({ title: t.fertilizerAlertTitle, text: fertilizerText, type: 'warning' });
        }
    }
    
    const hasActionableAlerts = recommendations.some(rec => rec.type === 'critical' || rec.type === 'warning');

    // --- 3. Harvest Prediction ---
    const isTrendingUp = field.yieldHistory.length > 2 && analyticsData.predictedYield > field.yieldHistory[field.yieldHistory.length - 3];
    const sizeUnit = state.currentUser.preferredUnits === 'imperial' ? t.fieldDetails.acresUnit : t.fieldDetails.feddanUnit;
    
    let harvestText;
    if(isTrendingUp) {
        harvestText = `Yield potential is trending positively. ` + t.harvestPredictionText
            .replace('{yield}', `<strong>${analyticsData.predictedYield.toFixed(2)}</strong>`)
            .replace('{unit}', sizeUnit);
    } else {
        harvestText = `Yield potential is stable. ` + t.harvestPredictionText
            .replace('{yield}', `<strong>${analyticsData.predictedYield.toFixed(2)}</strong>`)
            .replace('{unit}', sizeUnit);
    }
    recommendations.push({ title: t.harvestPredictionTitle, text: harvestText, type: 'success' });
    
    // If no actionable recommendations, add a success message.
    if (!hasActionableAlerts) {
        recommendations.unshift({
            title: '✅ All Systems Green',
            text: 'Your field is in optimal condition. Continue with your current management plan and monitor daily.',
            type: 'success'
        });
    }

    return recommendations;
}


function generateCriticalAlertsForField(field) {
    const t = translations[state.lang].alertMessages;
    const alerts = [];
    const units = state.currentUser.preferredUnits || 'metric';

    // Configurable thresholds
    const alertThresholds = {
        ndviDropPercent: 15,
        ndviIncreasePercent: 20,
        lowMoisture: 35,
        highMoisture: 75,
        heatWaveTempC: 38,
        diseaseMinTempC: 25,
        diseaseMaxTempC: 35
    };
    const heatWaveTemp = units === 'metric' ? alertThresholds.heatWaveTempC : celsiusToFahrenheit(alertThresholds.heatWaveTempC);

    // 1. Check for significant NDVI changes (drop or increase)
    if (field.ndviHistory && field.ndviHistory.length >= 2) {
        const last = field.ndviHistory[field.ndviHistory.length - 1];
        const secondLast = field.ndviHistory[field.ndviHistory.length - 2];
        const change = ((last - secondLast) / secondLast) * 100;

        if (change < -alertThresholds.ndviDropPercent) {
            alerts.push({
                type: 'ndvi_drop',
                severity: 'critical',
                icon: '📉',
                message: t.ndviDrop.replace('{percentage}', Math.abs(change).toFixed(0))
            });
        } else if (change > alertThresholds.ndviIncreasePercent) {
             alerts.push({
                type: 'ndvi_increase',
                severity: 'warning',
                icon: '📈',
                message: t.ndviIncrease.replace('{percentage}', change.toFixed(0))
            });
        }
    }

    // 2. Check for prolonged low soil moisture (Irrigation Need)
    if (field.moistureHistory && field.moistureHistory.length >= 3) {
        const recentMoisture = field.moistureHistory.slice(-3);
        const isDry = recentMoisture.every(m => m < alertThresholds.lowMoisture);
        const noRainExpected = field.weather.forecast.every(day => (day.precipitation || 0) < 20);

        if (isDry && noRainExpected) {
            alerts.push({
                type: 'moisture',
                severity: 'warning',
                icon: '💧',
                message: t.lowMoisture
            });
        }
    }

    // 3. Check for heat stress
    const isHeatWave = (field.weather.current.temp > alertThresholds.heatWaveTempC) && 
                      field.weather.forecast.slice(0, 2).every(day => day.temp > alertThresholds.heatWaveTempC);
    if (isHeatWave) {
        alerts.push({
            type: 'heat_stress',
            severity: 'critical',
            icon: '🔥',
            message: t.heatStress.replace('{temp}', displayTemp(alertThresholds.heatWaveTempC))
        });
    }

    // 4. Check for disease risk (fungal)
    if (field.moistureHistory && field.moistureHistory.length >= 3) {
        const recentMoisture = field.moistureHistory.slice(-3);
        const isHumid = recentMoisture.every(m => m > alertThresholds.highMoisture);
        const tempC = field.weather.current.temp;
        const isWarm = tempC > alertThresholds.diseaseMinTempC && tempC < alertThresholds.diseaseMaxTempC;

        if (isHumid && isWarm) {
            alerts.push({
                type: 'disease_risk',
                severity: 'warning',
                icon: '🍄',
                message: t.diseaseRisk
            });
        }
    }
    
    // 5. Check for scheduled irrigation
    const waterData = getWaterAndFootprintData(field);
    if (waterData.daysUntilNextIrrigation <= 1) {
        const dueDate = waterData.daysUntilNextIrrigation === 0 ? 'Today' : 'Tomorrow';
        alerts.push({
            type: 'irrigation',
            severity: 'warning',
            icon: '📅',
            message: t.irrigationAlert
                .replace('{crop}', field.crop)
                .replace('{dueDate}', dueDate)
                .replace('{amount}', waterData.nextIrrigationAmount.toString())
        });
    }


    return alerts;
}

function renderFieldAlerts(alerts) {
    if (alerts.length === 0) {
        return '';
    }
    const t = translations[state.lang];
    
    /**
     * Helper to convert markdown-style bolding to HTML `<strong>` tags.
     * @param {string} text The text to format.
     * @returns {string} The HTML formatted text.
     */
    const formatMessage = (text) => {
        return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');
    };

    const severities = {
        critical: {
            title: t.criticalAlerts,
            containerClasses: 'bg-red-100 border-red-500 text-red-800',
            iconClasses: 'text-red-500',
        },
        warning: {
            title: t.warningsTitle,
            containerClasses: 'bg-yellow-100 border-yellow-500 text-yellow-800',
            iconClasses: 'text-yellow-500',
        }
    };
    
    const icons = {
        ndvi_drop: 'M13 17h8m-8-4h5m-5-4h2', // Trend down
        ndvi_increase: 'M13 7h8m-8 4h5m-5 4h2', // Trend up
        moisture: 'M12 2.69l-5.66 5.66a8 8 0 1011.31 0z', // Drop
        heat_stress: 'M17.66 17.66A8 8 0 016.34 6.34', // Sun
        disease_risk: 'M12 15v2m-3-3v3m6-3v3M4 11a1 1 0 011-1h14a1 1 0 110 2H5a1 1 0 01-1-1z' // Fungi-like
    };

    const groupedAlerts = alerts.reduce((acc, alert) => {
        const severity = alert.severity || 'warning';
        if (!acc[severity]) {
            acc[severity] = [];
        }
        acc[severity].push(alert);
        return acc;
    }, {});
    
    const severityOrder = ['critical', 'warning'];
    
    return severityOrder.map(severity => {
        const alertGroup = groupedAlerts[severity];
        if (!alertGroup || alertGroup.length === 0) return '';
        
        const styles = severities[severity];
        if (!styles) return '';

        return `
            <div class="${styles.containerClasses} border-l-4 p-4 rounded-md shadow-sm mt-6" role="alert">
                <h4 class="font-bold text-lg mb-2">${styles.title}</h4>
                <ul class="space-y-2">
                    ${alertGroup.map(alert => {
                        const iconPath = icons[alert.type] || 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z';
                        return `
                            <li class="flex items-start">
                                <div class="flex-shrink-0 w-6 h-6 text-2xl text-center leading-6">${alert.icon || '⚠️'}</div>
                                <span class="ml-2 rtl:mr-2 rtl:ml-0">${formatMessage(alert.message)}</span>
                            </li>
                        `
                    }).join('')}
                </ul>
            </div>
        `;
    }).join('');
}


function renderDashboard() {
    const dashboardView = document.getElementById('dashboard-view');
    const t = translations[state.lang];
    const firstField = state.currentUser.fields[0];
    
    const aiRecommendations = firstField ? getAIRecommendations(firstField) : [];

    dashboardView.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column: Map and Fields -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Map Card -->
                <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                    <div class="flex flex-wrap gap-2 justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold">${t.myFieldsOverview}</h3>
                        <button id="refresh-dashboard-btn" class="px-4 py-2 text-sm font-medium text-green-700 bg-white border border-green-700 rounded-md hover:bg-green-50 disabled:opacity-50 disabled:cursor-wait flex items-center" ${state.isRefreshing ? 'disabled' : ''}>
                            <svg class="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 ${state.isRefreshing ? 'animate-spin' : ''}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 10M20 20l-1.5-1.5A9 9 0 003.5 14" />
                            </svg>
                            <span>${state.isRefreshing ? t.refreshing : t.refreshData}</span>
                        </button>
                    </div>
                     <div id="dashboard-map-container" class="bg-gray-200 h-64 sm:h-96 rounded-md"></div>
                </div>
                <!-- Data Visualization -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    ${firstField ? renderStatCard('🌿', t.ndviHealth, firstField.ndvi.toFixed(2), t.tooltips.ndvi) : renderStatCard('🌿', t.ndviHealth, 'N/A', t.tooltips.ndvi)}
                    ${firstField ? renderStatCard('💧', t.soilMoisture, `${firstField.moistureHistory[firstField.moistureHistory.length - 1]}%`, t.tooltips.soilMoisture) : renderStatCard('💧', t.soilMoisture, 'N/A', t.tooltips.soilMoisture)}
                    ${firstField ? renderStatCard('🧪', t.npkLevels, `N:${firstField.npkLevels[0]} P:${firstField.npkLevels[1]} K:${firstField.npkLevels[2]}`, t.tooltips.npk) : renderStatCard('🧪', t.npkLevels, 'N/A', t.tooltips.npk)}
                    ${firstField ? renderStatCard('🔥', t.heatStress, displayTemp(firstField.weather.current.temp), t.tooltips.heatStress) : renderStatCard('🔥', t.heatStress, 'N/A', t.tooltips.heatStress)}
                </div>
            </div>
            <!-- Right Column: AI & Weather -->
            <div class="space-y-6">
                <!-- AI Recommendations -->
                <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                    <h3 class="text-xl font-semibold mb-4 text-green-700">${t.aiRecommendations}</h3>
                    <div class="space-y-4">
                        ${aiRecommendations.map(rec => renderRecommendation(rec.title, rec.text, rec.type)).join('')}
                    </div>
                </div>
                <!-- Weather -->
                ${firstField ? renderWeatherWidget(firstField.weather, t.weatherForecast) : ''}
            </div>
        </div>
    `;
    // Render charts and add event listeners after the elements are in the DOM
    setTimeout(() => {
        renderDashboardMap();
        // Chart rendering removed from dashboard
        document.getElementById('refresh-dashboard-btn')?.addEventListener('click', handleRefreshData);
    }, 0);
}


function renderDashboardMap() {
    const mapContainer = document.getElementById('dashboard-map-container');
    if (!mapContainer) return;
    const t = translations[state.lang];

    if (dashboardMapInstance) {
        dashboardMapInstance.remove();
        dashboardMapInstance = null;
    }

    const fieldsWithBoundaries = state.currentUser.fields.filter(f => f.boundary && f.boundary.length > 0);

    if (fieldsWithBoundaries.length === 0) {
        mapContainer.innerHTML = `<div class="flex items-center justify-center h-full"><p class="text-gray-500">${t.noFieldsOnMap}</p></div>`;
        return;
    }

    requestAnimationFrame(() => {
        const currentContainer = document.getElementById('dashboard-map-container');
        if (!currentContainer) return;

        try {
            dashboardMapInstance = L.map(currentContainer);

            // Create a pane for labels to ensure they appear on top of polygons
            dashboardMapInstance.createPane('labels');
            dashboardMapInstance.getPane('labels').style.zIndex = 650;
            dashboardMapInstance.getPane('labels').style.pointerEvents = 'none';

            // Satellite Layer (base layer)
            L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri'
            }).addTo(dashboardMapInstance);

            // Labels Layer on the new pane
            L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Labels &copy; Esri',
                pane: 'labels'
            }).addTo(dashboardMapInstance);

            const fieldPolygons = fieldsWithBoundaries.map(field => {
                const polygon = L.polygon(field.boundary, { color: '#2E7D32', weight: 2 });
                
                polygon.bindTooltip(field.name, {
                    permanent: true,
                    direction: 'center',
                    className: 'field-map-label'
                }).openTooltip();

                polygon.on('mouseover', function() {
                    this.setStyle({ weight: 4, color: '#F59E0B' }); // Thicker and a highlight color
                    this.bringToFront();
                });
                polygon.on('mouseout', function() {
                    this.setStyle({ weight: 2, color: '#2E7D32' }); // Revert to original style
                });

                return polygon;
            });

            if (fieldPolygons.length > 0) {
                const featureGroup = L.featureGroup(fieldPolygons).addTo(dashboardMapInstance);
                dashboardMapInstance.fitBounds(featureGroup.getBounds().pad(0.1));
            } else {
                 // Fallback if no valid polygons were created
                dashboardMapInstance.setView([26.8206, 30.8025], 6); // Center of Egypt
            }

        } catch (e) {
            console.error("Error initializing dashboard map:", e);
            currentContainer.innerHTML = `<p class="p-4 text-center text-red-500">${t.mapLoadError}</p>`;
        }
    });
}

function renderFieldMap(field: any, mapContainerId: string) {
    const mapContainer = document.getElementById(mapContainerId);
    if (!mapContainer) return;

    if (fieldMapInstance) {
        try {
            fieldMapInstance.remove();
        } catch(e) {
            // Ignore errors if map was already removed
        }
        fieldMapInstance = null;
    }
    
    requestAnimationFrame(() => {
        const currentContainer = document.getElementById(mapContainerId);
        if (!currentContainer) {
            return;
        }

        try {
            fieldMapInstance = L.map(currentContainer).setView(field.location, 16);
            
            fieldMapInstance.createPane('labels');
            fieldMapInstance.getPane('labels').style.zIndex = 650;
            fieldMapInstance.getPane('labels').style.pointerEvents = 'none';

            L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri'
            }).addTo(fieldMapInstance);
            
            L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Labels &copy; Esri',
                pane: 'labels'
            }).addTo(fieldMapInstance);

            if (field.boundary && field.boundary.length > 0) {
                const polygon = L.polygon(field.boundary, { color: '#2E7D32', weight: 2 }).addTo(fieldMapInstance);
                
                polygon.bindTooltip(field.name, {
                    permanent: true,
                    direction: 'center',
                    className: 'field-map-label'
                }).openTooltip();

                polygon.on('mouseover', function() {
                    this.setStyle({ weight: 4, color: '#F59E0B' });
                });
                polygon.on('mouseout', function() {
                    this.setStyle({ weight: 2, color: '#2E7D32' });
                });
                
                fieldMapInstance.fitBounds(polygon.getBounds().pad(0.1));
            }
        } catch (e) {
            console.error("Error initializing field map:", e);
            const t = translations[state.lang];
            currentContainer.innerHTML = `<p class="p-4 text-center text-red-500">${t.mapLoadError}</p>`;
        }
    });
}

function getNdviStatus(ndvi) {
    const t = translations[state.lang];
    if (ndvi >= 0.7) {
        return { status: t.healthy, color: 'bg-green-500', textClass: 'text-green-700' };
    } else if (ndvi >= 0.4) {
        return { status: t.moderate, color: 'bg-yellow-500', textClass: 'text-yellow-700' };
    } else {
        return { status: t.poor, color: 'bg-red-500', textClass: 'text-red-700' };
    }
}

function renderFieldCharts(field) {
    const t = translations[state.lang];
    const hasPremiumAccess = isPremiumOrTrial();

    renderLineChart('field-ndvi-chart', 'NDVI Index', field.ndviHistory);
    renderLineChart('field-soil-moisture-chart', 'Moisture (%)', field.moistureHistory);
    renderLineChart('field-yield-chart', 'Yield (tons/feddan)', field.yieldHistory, 'blue');

    // NPK is now a free feature
    if (field.npkLevels) renderBarChart('field-npk-chart', ['N', 'P', 'K'], field.npkLevels);

    if (hasPremiumAccess) {
        if (field.eviHistory) renderLineChart('field-evi-chart', 'EVI', field.eviHistory, 'purple');
        if (field.gciHistory) renderLineChart('field-gci-chart', 'GCI', field.gciHistory, 'teal');
        if (field.ndreHistory) renderLineChart('field-ndre-chart', 'NDRE', field.ndreHistory, 'orange');
        if (field.gndviHistory) renderLineChart('field-gndvi-chart', 'GNDVI', field.gndviHistory, 'lime');
        if (field.ndwiHistory) renderLineChart('field-ndwi-chart', 'NDWI', field.ndwiHistory, 'cyan');
        if (field.msiHistory) renderLineChart('field-msi-chart', 'MSI', field.msiHistory, 'brown');
    }
}


function renderFields() {
    const fieldsView = document.getElementById('fields-view');
    const { fields } = state.currentUser;
    const t = translations[state.lang];
    const hasPremiumAccess = isPremiumOrTrial();

    if (!fields || fields.length === 0) {
        fieldsView.innerHTML = `<div class="text-center p-8 bg-white rounded-lg shadow-md">
            <h3 class="text-xl font-semibold">${t.noFieldsFound}</h3>
            <p class="text-gray-500 mt-2">${t.addFirstFieldPrompt}</p>
            <button id="add-field-btn-empty" class="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">${t.addNewField}</button>
        </div>`;
        document.getElementById('add-field-btn-empty')?.addEventListener('click', () => showAddFieldModal());
        return;
    }

    // If no field is selected or selected field doesn't exist, default to the first one
    if (state.selectedFieldId === null || !fields.some(f => f.id === state.selectedFieldId)) {
        state.selectedFieldId = fields.length > 0 ? fields[0].id : null;
    }

    const selectedField = fields.find(f => f.id === state.selectedFieldId);

    const fieldsListHtml = fields.map(field => {
        const { status, color } = getNdviStatus(field.ndvi);
        return `
        <li data-field-id="${field.id}" class="field-item p-4 border-b cursor-pointer hover:bg-gray-50 ${field.id === state.selectedFieldId ? 'selected-field' : ''}">
            <div class="flex items-center justify-between">
                <h4 class="font-semibold">${field.name}</h4>
                <span class="health-indicator ${color}" title="${status}"></span>
            </div>
            <p class="text-sm text-gray-500">${field.crop} - ${displaySize(field.size)}</p>
        </li>
    `}).join('');

    let locationText = '';
    if (selectedField) {
         if (typeof selectedField.location === 'string') {
            locationText = selectedField.location;
        } else if (selectedField.location && typeof selectedField.location.lat === 'number') {
            locationText = `Lat: ${selectedField.location.lat.toFixed(5)}, Lon: ${selectedField.location.lng.toFixed(5)}`;
        }
    }

    let selectedFieldDetailsHtml = `<div class="text-center p-8 bg-white rounded-lg shadow-md"><h3 class="text-xl font-semibold">${t.noFieldsToDisplay}</h3></div>`;

    if (selectedField) {
        const { status, color, textClass } = getNdviStatus(selectedField.ndvi);
        const fieldAlerts = generateCriticalAlertsForField(selectedField);
        
        // Check for critical alerts and simulate sending an email
        for (const alert of fieldAlerts) {
            if (alert.severity === 'critical') {
                const alertKey = `${selectedField.id}-${alert.type}`;
                if (!state.sentAlerts.includes(alertKey)) {
                    sendEmailAlert(state.currentUser, selectedField, alert);
                    state.sentAlerts.push(alertKey);
                }
            }
        }
        
        const currentMoisture = selectedField.moistureHistory[selectedField.moistureHistory.length - 1];
        const cropAge = calculateCropAge(selectedField.plantingDate);
        const waterData = getWaterAndFootprintData(selectedField);
        const soilTextureKey = getSoilTexture(selectedField);
        const soilHealthData = getSoilHealthScore(selectedField);


        selectedFieldDetailsHtml = `
            <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                <div class="flex flex-wrap gap-4 justify-between items-start mb-4">
                    <div>
                        <h3 class="text-2xl font-bold text-green-800">${selectedField.name}</h3>
                        <div class="mt-2 flex items-center">
                            <span class="health-indicator ${color} mr-2 rtl:ml-2 rtl:mr-0"></span>
                            <span class="font-semibold ${textClass}">${t.healthStatus}: ${status}</span>
                        </div>
                        <div class="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-gray-600">
                            <span><strong>${t.fieldDetails.crop}:</strong> ${selectedField.crop}</span>
                            <span><strong>${t.fieldDetails.size}:</strong> ${displaySize(selectedField.size)}</span>
                            <span><strong>${t.fieldDetails.location}:</strong> ${locationText}</span>
                            <span><strong>${t.fieldDetails.irrigation}:</strong> ${selectedField.irrigation}</span>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2 flex-shrink-0">
                         <button id="edit-field-btn" class="px-3 py-1 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">${t.editField}</button>
                         <button id="delete-field-btn" class="px-3 py-1 text-sm font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors">${t.deleteField}</button>
                    </div>
                </div>
                ${renderFieldAlerts(fieldAlerts)}
            </div>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">${t.healthStatus} & Vigor</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        ${renderChartCard(t.ndviHealth, 'field-ndvi-chart', t.tooltips.ndvi, selectedField.ndvi, 'ndvi')}
                        ${hasPremiumAccess ? renderChartCard(t.gndvi, 'field-gndvi-chart', t.tooltips.gndvi, selectedField.gndvi, 'gndvi') : renderDisabledCard(t.gndvi, t.tooltips.gndvi)}
                        ${hasPremiumAccess ? renderChartCard(t.evi, 'field-evi-chart', t.tooltips.evi, selectedField.evi, 'evi') : renderDisabledCard(t.evi, t.tooltips.evi)}
                        ${hasPremiumAccess ? renderChartCard(t.gci, 'field-gci-chart', t.tooltips.gci, selectedField.gci, 'gci') : renderDisabledCard(t.gci, t.tooltips.gci)}
                        ${hasPremiumAccess ? renderChartCard(t.ndre, 'field-ndre-chart', t.tooltips.ndre, selectedField.ndre, 'ndre') : renderDisabledCard(t.ndre, t.tooltips.ndre)}
                        ${hasPremiumAccess ? `
                        <div class="bg-white p-6 rounded-lg shadow-inner sm:col-span-2">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-xl font-semibold text-green-700">${t.aiFieldAnalysis}</h3>
                                ${renderInfoTooltip(t.tooltips.aiAnalysis)}
                            </div>
                            <div id="ai-field-analysis-content" class="min-h-[100px]">
                                <div class="flex flex-col items-center justify-center text-gray-500">
                                    <div class="loader-spinner-small"></div>
                                    <span class="mt-2">${t.analyzingData}</span>
                                </div>
                            </div>
                        </div>
                        ` : `
                        <div class="bg-white p-6 rounded-lg shadow-inner sm:col-span-2 relative">
                            <div class="absolute inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
                                <div class="text-center p-4">
                                    <span class="text-3xl">🔒</span>
                                    <p class="font-bold text-gray-700 mt-2">${t.premiumFeature}</p>
                                    <button class="upgrade-button-small mt-2">${t.upgradeNow}</button>
                                </div>
                            </div>
                            <div class="opacity-40">
                                <div class="flex items-center justify-between mb-4">
                                    <h3 class="text-xl font-semibold text-green-700">${t.aiFieldAnalysis}</h3>
                                    ${renderInfoTooltip(t.tooltips.aiAnalysis)}
                                </div>
                                <div class="min-h-[100px]"></div>
                            </div>
                        </div>
                        `}
                    </div>
                </div>
            </details>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">${t.waterManagement}</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         <div class="col-span-full">
                            ${renderWeatherWidget(selectedField.weather)}
                         </div>

                        <div class="col-span-full p-4 rounded-lg shadow-inner ${soilHealthData.colorClass}">
                            <p class="text-sm font-semibold text-center">${t.soilHealthScore}</p>
                            <div class="flex items-baseline justify-center text-center mt-1">
                                <p class="text-4xl font-bold">${soilHealthData.score}</p>
                                <p class="text-lg ml-1 rtl:mr-1 rtl:ml-0">/ 10</p>
                            </div>
                            <p class="text-center font-medium">${soilHealthData.rating}</p>
                        </div>

                        ${renderChartCard(t.soilMoisture, 'field-soil-moisture-chart', t.tooltips.soilMoisture, currentMoisture, 'soilMoisture')}
                        ${hasPremiumAccess ? renderChartCard(t.ndwi, 'field-ndwi-chart', t.tooltips.ndwi, selectedField.ndwi, 'ndwi') : renderDisabledCard(t.ndwi, t.tooltips.ndwi)}
                        ${hasPremiumAccess ? renderChartCard(t.msi, 'field-msi-chart', t.tooltips.msi, selectedField.msi, 'msi') : renderDisabledCard(t.msi, t.tooltips.msi)}
                        ${renderChartCard(t.npkLevels, 'field-npk-chart', t.tooltips.npk)}
                        <div class="bg-green-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.nextIrrigation}</p>
                            <p class="text-lg sm:text-2xl font-bold text-blue-700">
                                ${waterData.nextIrrigationDate}
                            </p>
                             <span class="text-sm font-medium text-gray-700">~${waterData.nextIrrigationAmount} L/m²</span>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.cropAge}</p>
                            <p class="text-2xl font-bold">${cropAge} <span class="text-base font-normal">${t.days}</span></p>
                        </div>
                        <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.soilTexture}</p>
                            <p class="text-xl font-bold">${t.soilTypes[soilTextureKey]}</p>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.waterSaved}</p>
                            <p class="text-xl font-bold">${(selectedField.waterSaved / 1000).toFixed(1)} <span class="text-base font-normal">m³</span></p>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.carbonFootprint}</p>
                            <p class="text-xl font-bold">${selectedField.carbonSaved.toFixed(0)} <span class="text-base font-normal">kg CO₂e</span></p>
                        </div>
                    </div>
                </div>
            </details>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">Yield & Location</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${renderChartCard(t.cropYieldPotential, 'field-yield-chart', t.tooltips.cropYield, waterData.predictedYield)}
                        <div class="bg-white p-4 rounded-lg shadow-inner">
                            <h4 class="font-semibold text-gray-800 mb-2">${t.fieldLocation}</h4>
                            <div id="field-location-map" class="bg-gray-200 h-64 rounded-md"></div>
                        </div>
                    </div>
                </div>
            </details>
        `;
    }
    
    const isFreeUser = state.currentUser.plan === 'Free' && !isTrialActive();
    const fieldsLimitReached = isFreeUser && fields.length >= 1;

    fieldsView.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Field List -->
            <div class="lg:col-span-1 bg-white rounded-lg shadow-md">
                <div class="p-4 border-b flex justify-between items-center">
                    <h3 class="text-xl font-semibold">${t.myFields}</h3>
                     <button id="refresh-fields-btn" class="px-3 py-1 text-sm font-medium text-green-700 bg-white border border-green-700 rounded-md hover:bg-green-50 disabled:opacity-50 disabled:cursor-wait flex items-center" ${state.isRefreshing ? 'disabled' : ''}>
                        <svg class="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 ${state.isRefreshing ? 'animate-spin' : ''}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 10M20 20l-1.5-1.5A9 9 0 003.5 14" />
                        </svg>
                        <span class="hidden sm:inline">${state.isRefreshing ? t.refreshing : t.refreshData}</span>
                    </button>
                </div>
                <ul id="field-list" class="max-h-[70vh] overflow-y-auto">
                    ${fieldsListHtml}
                </ul>
                <div class="p-4 border-t">
                    <div class="mb-4">
                        <h4 class="text-sm font-semibold text-gray-600 mb-2">${t.healthLegend}</h4>
                        <div class="space-y-1 text-xs text-gray-600">
                            <div class="legend-item"><span class="health-indicator bg-green-500"></span> ${t.healthy} (NDVI &ge; 0.7)</div>
                            <div class="legend-item"><span class="health-indicator bg-yellow-500"></span> ${t.moderate} (0.4 &ndash; 0.7)</div>
                            <div class="legend-item"><span class="health-indicator bg-red-500"></span> ${t.poor} (NDVI &lt; 0.4)</div>
                        </div>
                    </div>
                    <div class="relative group">
                        <button 
                            id="add-field-btn" 
                            class="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 ${fieldsLimitReached ? 'opacity-50 cursor-not-allowed' : ''}"
                            ${fieldsLimitReached ? 'disabled' : ''}
                        >
                            ${t.addNewField}
                        </button>
                        ${fieldsLimitReached ? `<div class="tooltip-content bottom-full mb-2">${t.planLimitReachedTooltip}</div>` : ''}
                    </div>
                </div>
            </div>

            <!-- Field Details -->
            <div id="field-detail-content" class="lg:col-span-2 space-y-6">
                ${selectedFieldDetailsHtml}
            </div>
        </div>
    `;
    
    // Render charts and map for the selected field
    if (selectedField) {
        renderFieldMap(selectedField, 'field-location-map');
        setTimeout(() => {
            renderFieldCharts(selectedField);
            
            // Trigger AI Analysis with debouncing, only for Premium users
            if (hasPremiumAccess) {
                const analysisContent = document.getElementById('ai-field-analysis-content');
                if (analysisContent) {
                    // Clear any pending analysis request from a previous selection
                    if (aiAnalysisDebounceTimer) {
                        clearTimeout(aiAnalysisDebounceTimer);
                    }
                    
                    // The loading spinner is already in the HTML from the main render pass.
                    // We set a timer to fetch the analysis. If the user clicks another field
                    // quickly, this timer will be cancelled.
                    aiAnalysisDebounceTimer = setTimeout(() => {
                        getAIFieldAnalysis(selectedField, state.lang)
                            .then(analysisText => {
                                // Ensure the response is for the currently selected field, preventing race conditions.
                                const currentSelectedField = state.currentUser.fields.find(f => f.id === state.selectedFieldId);
                                if (currentSelectedField && currentSelectedField.id === selectedField.id) {
                                    if (analysisText.startsWith('RATE_LIMIT_ERROR:')) {
                                        const message = analysisText.replace('RATE_LIMIT_ERROR:', '');
                                        analysisContent.innerHTML = `<p class="text-yellow-700 p-4 bg-yellow-100 rounded-md">${message}</p>`;
                                    } else {
                                        analysisContent.innerHTML = `<div class="text-gray-700 whitespace-pre-wrap">${markdownToHtml(analysisText)}</div>`;
                                    }
                                }
                            })
                            .catch(error => {
                                console.error("AI Analysis Error:", error);
                                const currentSelectedField = state.currentUser.fields.find(f => f.id === state.selectedFieldId);
                                if (currentSelectedField && currentSelectedField.id === selectedField.id) {
                                    analysisContent.innerHTML = `<p class="text-red-500">${t.aiError}</p>`;
                                }
                            });
                    }, 500); // Debounce for 500ms
                }
            }
        }, 0);
    }
    
    // Add event listeners
    document.getElementById('field-list')?.querySelectorAll('.field-item').forEach(item => {
        item.addEventListener('click', handleFieldSelect);
    });
    document.getElementById('add-field-btn')?.addEventListener('click', () => showAddFieldModal());
    document.getElementById('edit-field-btn')?.addEventListener('click', handleEditField);
    document.getElementById('delete-field-btn')?.addEventListener('click', handleDeleteField);
    document.getElementById('refresh-fields-btn')?.addEventListener('click', handleRefreshData);
}

function renderFieldReportDetail(field) {
    if (!field) return '';

    const t = translations[state.lang];
    const hasPremiumAccess = isPremiumOrTrial();
    const { status, color, textClass } = getNdviStatus(field.ndvi);
    const fieldAlerts = generateCriticalAlertsForField(field);
    const currentMoisture = field.moistureHistory[field.moistureHistory.length - 1];
    const cropAge = calculateCropAge(field.plantingDate);
    const waterData = getWaterAndFootprintData(field);
    const soilTextureKey = getSoilTexture(field);
    const soilHealthData = getSoilHealthScore(field);

    let locationText = '';
    if (typeof field.location === 'string') {
        locationText = field.location;
    } else if (field.location && typeof field.location.lat === 'number') {
        locationText = `Lat: ${field.location.lat.toFixed(5)}, Lon: ${field.location.lng.toFixed(5)}`;
    }

    return `
        <div id="printable-report-area" class="space-y-6">
            <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                <div class="flex flex-wrap gap-4 justify-between items-start mb-4">
                    <div>
                        <h3 class="text-2xl font-bold text-green-800">${field.name}</h3>
                        <div class="mt-2 flex items-center">
                            <span class="health-indicator ${color} mr-2 rtl:ml-2 rtl:mr-0"></span>
                            <span class="font-semibold ${textClass}">${t.healthStatus}: ${status}</span>
                        </div>
                        <div class="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-gray-600">
                            <span><strong>${t.fieldDetails.crop}:</strong> ${field.crop}</span>
                            <span><strong>${t.fieldDetails.size}:</strong> ${displaySize(field.size)}</span>
                            <span><strong>${t.fieldDetails.location}:</strong> ${locationText}</span>
                            <span><strong>${t.fieldDetails.irrigation}:</strong> ${field.irrigation}</span>
                        </div>
                    </div>
                </div>
                ${renderFieldAlerts(fieldAlerts)}
            </div>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">${t.healthStatus} & Vigor</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        ${renderChartCard(t.ndviHealth, 'report-ndvi-chart', t.tooltips.ndvi, field.ndvi, 'ndvi')}
                        ${hasPremiumAccess ? renderChartCard(t.gndvi, 'report-gndvi-chart', t.tooltips.gndvi, field.gndvi, 'gndvi') : renderDisabledCard(t.gndvi, t.tooltips.gndvi)}
                        ${hasPremiumAccess ? renderChartCard(t.evi, 'report-evi-chart', t.tooltips.evi, field.evi, 'evi') : renderDisabledCard(t.evi, t.tooltips.evi)}
                        ${hasPremiumAccess ? renderChartCard(t.gci, 'report-gci-chart', t.tooltips.gci, field.gci, 'gci') : renderDisabledCard(t.gci, t.tooltips.gci)}
                        ${hasPremiumAccess ? renderChartCard(t.ndre, 'report-ndre-chart', t.tooltips.ndre, field.ndre, 'ndre') : renderDisabledCard(t.ndre, t.tooltips.ndre)}
                        ${hasPremiumAccess ? `
                        <div class="bg-white p-6 rounded-lg shadow-inner sm:col-span-2">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-xl font-semibold text-green-700">${t.aiFieldAnalysis}</h3>
                                ${renderInfoTooltip(t.tooltips.aiAnalysis)}
                            </div>
                            <div id="report-ai-analysis-content" class="min-h-[100px]">
                                <div class="flex flex-col items-center justify-center text-gray-500">
                                    <div class="loader-spinner-small"></div>
                                    <span class="mt-2">${t.analyzingData}</span>
                                </div>
                            </div>
                        </div>
                        ` : `
                        <div class="bg-white p-6 rounded-lg shadow-inner sm:col-span-2 relative">
                            <div class="absolute inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
                                <div class="text-center p-4">
                                    <span class="text-3xl">🔒</span>
                                    <p class="font-bold text-gray-700 mt-2">${t.premiumFeature}</p>
                                    <button class="upgrade-button-small mt-2">${t.upgradeNow}</button>
                                </div>
                            </div>
                            <div class="opacity-40">
                                <div class="flex items-center justify-between mb-4">
                                    <h3 class="text-xl font-semibold text-green-700">${t.aiFieldAnalysis}</h3>
                                    ${renderInfoTooltip(t.tooltips.aiAnalysis)}
                                </div>
                                <div class="min-h-[100px]"></div>
                            </div>
                        </div>
                        `}
                    </div>
                </div>
            </details>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">${t.waterManagement}</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         <div class="col-span-full">
                            ${renderWeatherWidget(field.weather)}
                         </div>
                        <div class="col-span-full p-4 rounded-lg shadow-inner ${soilHealthData.colorClass}">
                            <p class="text-sm font-semibold text-center">${t.soilHealthScore}</p>
                            <div class="flex items-baseline justify-center text-center mt-1">
                                <p class="text-4xl font-bold">${soilHealthData.score}</p>
                                <p class="text-lg ml-1 rtl:mr-1 rtl:ml-0">/ 10</p>
                            </div>
                            <p class="text-center font-medium">${soilHealthData.rating}</p>
                        </div>
                        ${renderChartCard(t.soilMoisture, 'report-soil-moisture-chart', t.tooltips.soilMoisture, currentMoisture, 'soilMoisture')}
                        ${hasPremiumAccess ? renderChartCard(t.ndwi, 'report-ndwi-chart', t.tooltips.ndwi, field.ndwi, 'ndwi') : renderDisabledCard(t.ndwi, t.tooltips.ndwi)}
                        ${hasPremiumAccess ? renderChartCard(t.msi, 'report-msi-chart', t.tooltips.msi, field.msi, 'msi') : renderDisabledCard(t.msi, t.tooltips.msi)}
                        ${renderChartCard(t.npkLevels, 'report-npk-chart', t.tooltips.npk)}
                        <div class="bg-green-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.nextIrrigation}</p>
                            <p class="text-lg sm:text-2xl font-bold text-blue-700">${waterData.nextIrrigationDate}</p>
                             <span class="text-sm font-medium text-gray-700">~${waterData.nextIrrigationAmount} L/m²</span>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.cropAge}</p>
                            <p class="text-2xl font-bold">${cropAge} <span class="text-base font-normal">${t.days}</span></p>
                        </div>
                        <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.soilTexture}</p>
                            <p class="text-xl font-bold">${t.soilTypes[soilTextureKey]}</p>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.waterSaved}</p>
                            <p class="text-xl font-bold">${(field.waterSaved / 1000).toFixed(1)} <span class="text-base font-normal">m³</span></p>
                        </div>
                         <div class="bg-gray-50 p-4 rounded-lg shadow-inner text-center">
                            <p class="text-sm text-gray-600">${t.carbonFootprint}</p>
                            <p class="text-xl font-bold">${field.carbonSaved.toFixed(0)} <span class="text-base font-normal">kg CO₂e</span></p>
                        </div>
                    </div>
                </div>
            </details>
             <details class="bg-white rounded-lg shadow-md overflow-hidden" open>
                <summary class="p-4 sm:p-6 cursor-pointer text-xl font-semibold text-green-700">Yield & Location</summary>
                <div class="p-4 sm:p-6 pt-0">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${renderChartCard(t.cropYieldPotential, 'report-yield-chart', t.tooltips.cropYield, waterData.predictedYield)}
                        <div class="bg-white p-4 rounded-lg shadow-inner">
                            <h4 class="font-semibold text-gray-800 mb-2">${t.fieldLocation}</h4>
                            <div id="report-location-map" class="bg-gray-200 h-64 rounded-md"></div>
                        </div>
                    </div>
                </div>
            </details>
        </div>
    `;
}


function renderAllReportCharts(field) {
    const t = translations[state.lang];
    const hasPremiumAccess = isPremiumOrTrial();

    renderLineChart('report-ndvi-chart', 'NDVI', field.ndviHistory);
    renderLineChart('report-soil-moisture-chart', 'Moisture', field.moistureHistory);
    renderLineChart('report-yield-chart', 'Yield', field.yieldHistory, 'blue');

    // NPK is now a free feature
    if (field.npkLevels) renderBarChart('report-npk-chart', ['N', 'P', 'K'], field.npkLevels);

    if (hasPremiumAccess) {
        if (field.eviHistory) renderLineChart('report-evi-chart', 'EVI', field.eviHistory, 'purple');
        if (field.gciHistory) renderLineChart('report-gci-chart', 'GCI', field.gciHistory, 'teal');
        if (field.ndreHistory) renderLineChart('report-ndre-chart', 'NDRE', field.ndreHistory, 'orange');
        if (field.gndviHistory) renderLineChart('report-gndvi-chart', 'GNDVI', field.gndviHistory, 'lime');
        if (field.ndwiHistory) renderLineChart('report-ndwi-chart', 'NDWI', field.ndwiHistory, 'cyan');
        if (field.msiHistory) renderLineChart('report-msi-chart', 'MSI', field.msiHistory, 'brown');
    }
}

function renderReports() {
    const reportsView = document.getElementById('reports-view');
    const { fields } = state.currentUser;
    const t = translations[state.lang];
    const hasPremiumAccess = isPremiumOrTrial();

    // Calculations for overall analytics
    const totalFields = fields.length;
    const totalAcreage = fields.reduce((sum, field) => sum + field.size, 0);
    const totalNdvi = fields.reduce((sum, field) => sum + (field.ndvi || 0), 0);
    const avgNdvi = totalFields > 0 ? (totalNdvi / totalFields).toFixed(2) : 'N/A';
    const totalYield = fields.reduce((sum, field) => sum + (getWaterAndFootprintData(field).predictedYield * field.size), 0);
    
    const selectedField = fields.find(f => f.id === state.reportSelectedFieldId);

    reportsView.innerHTML = `
        <h2 class="text-2xl font-bold mb-6 no-print">${t.reportsTitle}</h2>
        
        <div class="mb-8 no-print">
            <h3 class="text-xl font-semibold mb-4">${t.overallAnalytics}</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                ${renderStatCard('🏞️', t.totalFields, totalFields, t.tooltips.totalFields)}
                ${renderStatCard('🗺️', t.totalAcreage, displaySize(totalAcreage), t.tooltips.totalAcreage)}
                ${renderStatCard('🌿', t.avgPlantHealth, avgNdvi, t.tooltips.avgNdvi)}
                ${renderStatCard('🌾', t.totalEstYield, `${totalYield.toFixed(2)} ${t.yieldUnit}`, t.tooltips.cropYield)}
            </div>
        </div>

        <!-- Field Specific Analysis -->
        <div class="bg-white p-4 sm:p-6 rounded-lg shadow-md">
             <div class="flex flex-wrap gap-4 justify-between items-center mb-6 no-print">
                <div>
                    <h3 class="text-xl font-semibold">${t.fieldSpecificAnalysis}</h3>
                    <p class="text-gray-600 mt-1">${t.selectFieldPrompt}</p>
                </div>
                 <div class="flex items-center space-x-2 rtl:space-x-reverse download-buttons-container">
                    <button id="download-pdf-btn" class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors" ${!selectedField ? 'disabled' : ''}>
                       <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span>${t.downloadPDF}</span>
                    </button>
                    <button id="download-csv-btn" class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors" ${!selectedField ? 'disabled' : ''}>
                       <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span>${t.downloadCSV}</span>
                    </button>
                </div>
            </div>
            
            <select id="report-field-select" class="w-full max-w-sm p-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 mb-6 no-print">
                <option value="" disabled ${!state.reportSelectedFieldId ? 'selected' : ''}>${t.selectFieldPrompt}</option>
                ${fields.map(f => `<option value="${f.id}" ${state.reportSelectedFieldId === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}
            </select>
            
            <div id="report-detail-container">
                ${selectedField ? renderFieldReportDetail(selectedField) : ''}
            </div>
        </div>
    `;

    document.getElementById('report-field-select')?.addEventListener('change', handleReportFieldSelect);
    document.getElementById('download-pdf-btn')?.addEventListener('click', handleDownloadPDF);
    document.getElementById('download-csv-btn')?.addEventListener('click', handleDownloadCSV);

    if (selectedField) {
        renderFieldMap(selectedField, 'report-location-map');
        setTimeout(() => {
            renderAllReportCharts(selectedField);
            
            // Trigger AI analysis for the report view, only for Premium users
            if (hasPremiumAccess) {
                const analysisContent = document.getElementById('report-ai-analysis-content');
                if(analysisContent) {
                    if (reportAiAnalysisDebounceTimer) {
                        clearTimeout(reportAiAnalysisDebounceTimer);
                    }

                    analysisContent.innerHTML = `
                        <div class="flex flex-col items-center justify-center text-gray-500">
                            <div class="loader-spinner-small"></div>
                            <span class="mt-2">${t.analyzingData}</span>
                        </div>
                    `;

                    reportAiAnalysisDebounceTimer = setTimeout(() => {
                        getAIFieldAnalysis(selectedField, state.lang).then(analysisText => {
                            const currentSelectedField = state.currentUser.fields.find(f => f.id === state.reportSelectedFieldId);
                             if (currentSelectedField && currentSelectedField.id === selectedField.id) {
                                 if (analysisText.startsWith('RATE_LIMIT_ERROR:')) {
                                    const message = analysisText.replace('RATE_LIMIT_ERROR:', '');
                                    analysisContent.innerHTML = `<p class="text-yellow-700 p-4 bg-yellow-100 rounded-md">${message}</p>`;
                                } else {
                                    analysisContent.innerHTML = `<div class="text-gray-700 whitespace-pre-wrap">${markdownToHtml(analysisText)}</div>`;
                                }
                             }
                        }).catch(err => {
                            console.error("AI Report Analysis Error:", err);
                            analysisContent.innerHTML = `<p class="text-red-500">${t.aiError}</p>`;
                        });
                    }, 500);
                }
            }
        }, 100);
    }
}

function renderAdSpace() {
    const t = translations[state.lang];
    return `
        <div class="bg-white p-4 rounded-lg shadow-md sticky top-6">
            <span class="text-xs font-semibold text-gray-500">${t.sponsored}</span>
            <div class="mt-2">
                <img src="https://i.imgur.com/O6qT4mD.jpg" alt="Modern tractor in a field" class="rounded-md w-full h-40 object-cover">
                <h4 class="font-bold text-lg mt-3">${t.adTitle}</h4>
                <p class="text-sm text-gray-600 mt-1">${t.adContent}</p>
                <a href="#" class="mt-3 inline-block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-semibold">${t.adButton}</a>
            </div>
        </div>
    `;
}

function renderPostCard(post) {
    const t = translations[state.lang];
    const isRepliesOpen = state.communitySelectedPostId === post.id;
    const isEditing = state.editingContent.type === 'post' && state.editingContent.id === post.id;
    const isAuthor = post.author === state.currentUser.name;

    return `
        <div class="post-card bg-white p-4 sm:p-6 rounded-lg shadow-md">
            <div class="group relative">
                <h3 class="text-xl font-bold text-green-800 mb-2">${post.title}</h3>
                <div class="text-sm text-gray-500 mb-4">
                    <span>${t.postedBy} <strong>${post.author}</strong></span>
                    <span class="mx-2">|</span>
                    <span>${formatTimeAgo(post.timestamp)}</span>
                </div>
                ${isAuthor && !isEditing ? `
                    <button data-action="edit" data-type="post" data-id="${post.id}" data-content="${post.content}" class="edit-btn absolute top-0 ${state.lang === 'ar' ? 'left-0' : 'right-0'}">
                       <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                       <span class="sr-only">${t.edit}</span>
                    </button>
                ` : ''}
            </div>
            
            <div class="text-gray-700 mb-4">
                 ${isEditing ? renderEditView() : `<p class="whitespace-pre-wrap">${post.content}</p>`}
            </div>
            <div class="flex items-center text-sm font-medium">
                <button data-action="toggle-replies" data-post-id="${post.id}" class="text-blue-600 hover:underline">
                    ${isRepliesOpen ? t.hideReplies : t.viewReplies} (${post.replies.length} ${t.repliesCount})
                </button>
            </div>
            ${isRepliesOpen ? `<div id="replies-for-${post.id}" class="mt-4">${renderRepliesSection(post)}</div>` : ''}
        </div>
    `;
}

function handleSaveProfile(e) {
    e.preventDefault();
    const t = translations[state.lang];
    const bio = (document.getElementById('profile-bio') as HTMLTextAreaElement).value;
    const preferredUnits = (document.querySelector('input[name="units"]:checked') as HTMLInputElement).value;

    state.currentUser.bio = bio;
    state.currentUser.preferredUnits = preferredUnits;
    allUsers[state.currentUserEmail] = state.currentUser;
    saveAppData();

    state.isEditingProfile = false;
    renderProfile();
    showToast('Profile updated successfully.', 'success');
}

function renderProfile() {
    const profileView = document.getElementById('profile-view');
    const t = translations[state.lang];
    const user = state.currentUser;

    if (state.isEditingProfile) {
        profileView.innerHTML = `
            <h2 class="text-2xl font-bold mb-6">${t.editProfile}</h2>
            <div class="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-lg shadow-md">
                <form id="edit-profile-form">
                    <div class="space-y-6">
                        <div>
                            <label for="profile-name" class="block text-sm font-medium text-gray-700">${t.fullNameLabel}</label>
                            <input type="text" id="profile-name" value="${user.name}" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 cursor-not-allowed" readonly>
                        </div>
                        <div>
                            <label for="profile-bio" class="block text-sm font-medium text-gray-700">${t.bio}</label>
                            <textarea id="profile-bio" rows="4" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">${user.bio || ''}</textarea>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">${t.preferredUnits}</label>
                            <fieldset class="mt-2">
                                <div class="space-y-2">
                                    <div class="flex items-center">
                                        <input id="units-metric" name="units" type="radio" ${user.preferredUnits === 'metric' ? 'checked' : ''} value="metric" class="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500">
                                        <label for="units-metric" class="ml-3 block text-sm font-medium text-gray-700">${t.metric}</label>
                                    </div>
                                    <div class="flex items-center">
                                        <input id="units-imperial" name="units" type="radio" ${user.preferredUnits === 'imperial' ? 'checked' : ''} value="imperial" class="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500">
                                        <label for="units-imperial" class="ml-3 block text-sm font-medium text-gray-700">${t.imperial}</label>
                                    </div>
                                </div>
                            </fieldset>
                        </div>
                    </div>
                    <div class="mt-8 flex justify-end space-x-3 rtl:space-x-reverse">
                        <button type="button" id="cancel-edit-profile-btn" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">${t.cancel}</button>
                        <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">${t.saveChanges}</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('edit-profile-form').addEventListener('submit', handleSaveProfile);
        document.getElementById('cancel-edit-profile-btn').addEventListener('click', () => {
            state.isEditingProfile = false;
            renderProfile();
        });
    } else {
        profileView.innerHTML = `
            <div class="flex justify-between items-center mb-6">
                 <h2 class="text-2xl font-bold">${t.profileTitle}</h2>
                 <button id="edit-profile-btn" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">${t.editProfile}</button>
            </div>
            <div class="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-lg shadow-md">
                <div class="space-y-4">
                    <div>
                        <h3 class="text-sm font-medium text-gray-500">${t.fullNameLabel}</h3>
                        <p class="mt-1 text-lg text-gray-900">${user.name}</p>
                    </div>
                    <div class="border-t border-gray-200"></div>
                    <div>
                        <h3 class="text-sm font-medium text-gray-500">${t.bio}</h3>
                        <p class="mt-1 text-lg text-gray-900 whitespace-pre-wrap">${user.bio || 'N/A'}</p>
                    </div>
                    <div class="border-t border-gray-200"></div>
                    <div>
                        <h3 class="text-sm font-medium text-gray-500">${t.preferredUnits}</h3>
                        <p class="mt-1 text-lg text-gray-900">${user.preferredUnits === 'metric' ? t.metric : t.imperial}</p>
                    </div>
                    <div class="border-t border-gray-200"></div>
                     <div>
                        <h3 class="text-sm font-medium text-gray-500">${t.currentPlan}</h3>
                        <p class="mt-1 text-lg font-semibold ${isPremiumOrTrial() ? 'text-green-600' : 'text-gray-900'}">
                            ${user.plan === 'Premium' ? (isTrialActive() ? t.premiumTrial : t.premiumPlan) : t.freePlan}
                        </p>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('edit-profile-btn').addEventListener('click', () => {
            state.isEditingProfile = true;
            renderProfile();
        });
    }
}

function renderCommunity() {
    const communityView = document.getElementById('community-view');
    const t = translations[state.lang];
    const postsHtml = allPosts
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .map(renderPostCard)
        .join('');

    communityView.innerHTML = `
        <div class="flex flex-wrap gap-4 justify-between items-center mb-6">
            <h2 class="text-2xl font-bold">${t.communityTitle}</h2>
            <button id="ask-question-btn" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                ${t.askQuestion}
            </button>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-6">
                ${postsHtml || `<div class="text-center p-8 bg-white rounded-lg shadow-md"><p>${t.noPosts}</p></div>`}
            </div>
            <aside class="lg:col-span-1">
                ${renderAdSpace()}
            </aside>
        </div>
    `;

    document.getElementById('ask-question-btn').addEventListener('click', showNewPostModal);
    
    // Add delegated event listeners for dynamic content
    communityView.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;

        // Toggle replies
        const toggleBtn = target.closest<HTMLElement>('[data-action="toggle-replies"]');
        if (toggleBtn) {
            const postIdStr = toggleBtn.dataset.postId;
            if (postIdStr) {
                const postId = parseInt(postIdStr, 10);
                if (!isNaN(postId)) handleToggleReplies(postId);
            }
        }
        
        // Start editing post or reply
        const editBtn = target.closest<HTMLElement>('[data-action="edit"]');
        if (editBtn) {
            const type = editBtn.dataset.type;
            const idStr = editBtn.dataset.id;
            const content = editBtn.dataset.content;
            if (type && idStr && content) {
                const id = parseInt(idStr, 10);
                if (!isNaN(id)) handleStartEdit(type, id, content);
            }
        }

        // Cancel editing
        if (target.closest('[data-action="cancel-edit"]')) {
            handleCancelEdit();
        }
    });


    communityView.addEventListener('submit', (e) => {
        e.preventDefault();
        const target = e.target as HTMLFormElement;

        // Add a new reply
        if (target.matches('#reply-form')) {
            handleReplySubmit(target);
        }
        
        // Save an edit
        if (target.matches('#edit-form')) {
            handleSaveEdit(target);
        }
    });
}

function formatTimeAgo(date) {
    const t = translations[state.lang];
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return t.justNow;
    
    const intervals = {
        [t.days]: 86400, [t.day]: 86400,
        [t.hours]: 3600, [t.hour]: 3600,
        [t.minutes]: 60, [t.minute]: 60,
    };
    
    let counter;
    for (const key in intervals) {
        counter = Math.floor(seconds / intervals[key]);
        if (counter > 0) {
            const singularKey = key.endsWith('s') ? key.slice(0, -1) : key;
            const correctKey = counter === 1 ? singularKey : key;
            if (state.lang === 'ar') {
                 // Arabic grammar for time is complex, simple format for now
                 return `${t.ago} ${counter} ${correctKey}`;
            }
            return `${counter} ${correctKey} ${t.ago}`;
        }
    }
    return t.justNow;
}

function renderEditView() {
    const t = translations[state.lang];
    return `
        <form id="edit-form" class="mt-2">
            <textarea class="w-full px-3 py-2 text-base border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500" rows="4" required>${state.editText}</textarea>
            <div class="flex items-center justify-end space-x-2 rtl:space-x-reverse mt-2">
                <button type="button" data-action="cancel-edit" class="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">${t.cancel}</button>
                <button type="submit" class="px-3 py-1 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700">${t.save}</button>
            </div>
        </form>
    `;
}

function renderReplyCard(reply) {
    const t = translations[state.lang];
    const isEditing = state.editingContent.type === 'reply' && state.editingContent.id === reply.id;
    const isAuthor = reply.author === state.currentUser.name;

    return `
        <div class="group relative py-3">
            <div class="flex justify-between items-start">
                <div>
                    <span class="font-semibold text-sm">${reply.author}</span>
                    <span class="text-xs text-gray-500 ml-2 rtl:mr-2 rtl:ml-0">${formatTimeAgo(reply.timestamp)}</span>
                </div>
                 ${isAuthor && !isEditing ? `
                    <button data-action="edit" data-type="reply" data-id="${reply.id}" data-content="${reply.content}" class="edit-btn">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                    </button>
                ` : ''}
            </div>
            <div class="mt-1 text-gray-700">
                ${isEditing ? renderEditView() : `<p class="whitespace-pre-wrap text-sm">${reply.content}</p>`}
            </div>
        </div>
    `;
}

function renderRepliesSection(post) {
    const t = translations[state.lang];
    return `
        <div class="replies-section">
            ${post.replies.sort((a,b) => a.timestamp.getTime() - b.timestamp.getTime()).map(renderReplyCard).join('') || ''}
            <form id="reply-form" data-post-id="${post.id}" class="mt-4">
                 <textarea name="reply-content" required class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500" rows="2" placeholder="${t.yourReply}"></textarea>
                 <div class="text-right mt-2">
                     <button type="submit" class="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">${t.addReply}</button>
                 </div>
            </form>
        </div>
    `;
}

function renderPlans() {
    const plansView = document.getElementById('plans-view');
    const t = translations[state.lang];

    const plans = [
        { name: t.freePlanName, price: t.freePlanPrice, features: t.freePlanFeatures, id: 'free' },
        { name: t.proPlanName, price: t.proPlanPrice, features: t.proPlanFeatures, id: 'pro', recommended: true },
        { name: t.enterprisePlanName, price: t.enterprisePlanPrice, features: t.enterprisePlanFeatures, id: 'enterprise' }
    ];

    const renderPlanCard = (plan) => {
        const isCurrentPlan = state.currentUser.plan.toLowerCase() === plan.id;
        const isTrialingPro = isTrialActive() && plan.id === 'pro';

        let buttonHtml;
        if (isCurrentPlan) {
            buttonHtml = `<button class="w-full py-2 px-4 rounded-md bg-gray-200 text-gray-600 cursor-default">${t.currentPlan}</button>`;
        } else if (plan.id === 'free') {
             buttonHtml = `<button disabled class="w-full py-2 px-4 rounded-md bg-gray-100 text-gray-400 cursor-not-allowed">N/A</button>`;
        } else if (plan.id === 'pro') {
            if(state.currentUser.trialAvailable) {
                 buttonHtml = `<button data-plan-id="pro-trial" class="plan-select-btn w-full py-2 px-4 rounded-md bg-blue-600 text-white hover:bg-blue-700">${t.startFreeTrial}</button>`;
            } else {
                 buttonHtml = `<button data-plan-id="pro" class="plan-select-btn w-full py-2 px-4 rounded-md bg-green-600 text-white hover:bg-green-700">${t.upgradeToPro}</button>`;
            }
        } else if (plan.id === 'enterprise') {
            buttonHtml = `<button data-plan-id="enterprise" class="plan-select-btn w-full py-2 px-4 rounded-md bg-gray-800 text-white hover:bg-gray-900">${t.contactSales}</button>`;
        }

        return `
            <div class="border rounded-lg shadow-md p-6 flex flex-col ${plan.recommended ? 'border-green-500 border-2 relative' : 'border-gray-200'} bg-white">
                ${plan.recommended ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">${t.recommended}</div>` : ''}
                <h3 class="text-2xl font-bold text-center">${plan.name}</h3>
                <div class="my-4 text-center">
                    <span class="text-4xl font-extrabold">${plan.price}</span>
                    <span class="text-gray-500">${plan.id === 'pro' ? `${t.currency} ${t.pricePer6Months}` : ''}</span>
                </div>
                <ul class="space-y-3 mb-6 flex-grow">
                    ${plan.features.map(feature => `
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-green-500 mr-2 rtl:ml-2 rtl:mr-0 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                            <span>${feature}</span>
                        </li>
                    `).join('')}
                </ul>
                ${buttonHtml}
                ${plan.id === 'enterprise' ? `
                    <div class="enterprise-contact-info">
                        <a href="tel:${t.salesPhone}">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path></svg>
                            <span>${t.salesPhone}</span>
                        </a>
                        <a href="mailto:${t.salesEmail}">
                             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path></svg>
                            <span>${t.salesEmail}</span>
                        </a>
                    </div>
                `: ''}
            </div>
        `;
    };

    plansView.innerHTML = `
        <div class="max-w-4xl mx-auto">
            <div class="text-center mb-10">
                <h2 class="text-3xl font-bold">${t.plansTitle}</h2>
                <p class="text-gray-600 mt-2">${t.plansSubtitle}</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                ${plans.map(renderPlanCard).join('')}
            </div>
        </div>
    `;

    document.querySelectorAll('.plan-select-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const planId = (e.currentTarget as HTMLElement).dataset.planId;
            if (planId === 'pro-trial') {
                // Start trial
                state.currentUser.plan = 'Premium';
                state.currentUser.trialAvailable = false;
                state.currentUser.trialExpiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30-day trial
                saveAppData();
                showToast(t.trialStartedSuccess, 'success');
                renderView();
                updatePlanStatus();
            } else if (planId === 'pro') {
                // Open payment modal
                paymentModal.classList.remove('hidden');
            } else if (planId === 'enterprise') {
                // Could open a contact form or just show contact info
                showToast('Please contact sales for Enterprise plans.', 'info');
            }
        });
    });
}

/**
 * Updates the plan status display in the header, including the countdown timer.
 */
function updatePlanStatus() {
    const t = translations[state.lang];
    const user = state.currentUser;
    let expiryDate = null;
    let label = '';

    const isCurrentlyTrialing = isTrialActive();

    if (isCurrentlyTrialing) {
        expiryDate = new Date(user.trialExpiryDate);
        label = t.trialEndsIn;
    } else if (user.plan === 'Premium' && user.planExpiryDate) {
        expiryDate = new Date(user.planExpiryDate);
        label = t.planRenewsIn;
    }

    if (state.planCountdownInterval) {
        clearInterval(state.planCountdownInterval);
        state.planCountdownInterval = null;
    }

    if (expiryDate) {
        const updateCountdown = () => {
            const now = new Date().getTime();
            const distance = expiryDate.getTime() - now;

            if (distance < 0) {
                planStatusContainer.innerHTML = `<span class="text-sm font-medium text-red-600">Plan Expired</span>`;
                clearInterval(state.planCountdownInterval);
                // Here you would typically downgrade the user's plan
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            let timeString = '';
            if (days > 0) timeString = `${days}${t.day[0]} ${hours}${t.hour[0]}`;
            else if (hours > 0) timeString = `${hours}${t.hour[0]} ${minutes}${t.minute[0]}`;
            else if (minutes > 0) timeString = `${minutes}${t.minute[0]} ${seconds}${t.seconds[0]}`;
            else timeString = `${seconds} ${t.seconds}`;
            
            planStatusContainer.innerHTML = `
                <div class="text-sm font-medium ${isCurrentlyTrialing ? 'text-blue-600' : 'text-green-600'}">
                    <span>${label}: </span>
                    <span class="font-bold tabular-nums">${timeString}</span>
                </div>`;
        };

        updateCountdown();
        state.planCountdownInterval = setInterval(updateCountdown, 1000);
    } else {
         planStatusContainer.innerHTML = `<span class="text-sm font-medium">${t.freePlan}</span>`;
    }
}

function renderAdminPanel() {
    const adminView = document.getElementById('admin-view');
    const t = translations[state.lang];
    
    // Aggregate data from all users
    let totalWaterSaved = 0;
    let totalCarbonSaved = 0;
    let totalFields = 0;
    let freeUsers = 0;
    let proUsers = 0;
    
    const allUsersList = Object.values(allUsers).filter((user: any) => user.role !== 'admin');

    allUsersList.forEach((user: any) => {
        if (user.fields && user.fields.length > 0) {
            user.fields.forEach(field => {
                totalWaterSaved += field.waterSaved || 0;
                totalCarbonSaved += field.carbonSaved || 0;
            });
            totalFields += user.fields.length;
        }
        if (user.plan === 'Free') freeUsers++;
        if (user.plan === 'Premium') proUsers++;
    });

    const totalUserCount = allUsersList.length;
    const totalWaterSavedM3 = (totalWaterSaved / 1000).toFixed(1);

    adminView.innerHTML = `
        <h2 class="text-2xl font-bold mb-6">${t.adminPanel}</h2>
        
        <div class="mb-8">
            <h3 class="text-xl font-semibold mb-4">${t.platformStats}</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                ${renderStatCard('👥', t.totalUsers, totalUserCount)}
                ${renderStatCard('🆓', t.activeFreeUsers, freeUsers)}
                ${renderStatCard('👑', t.activePremiumUsers, proUsers)}
                ${renderStatCard('🏞️', t.totalFieldsMonitored, totalFields)}
                ${renderStatCard('💧', t.totalWaterSaved, `${totalWaterSavedM3} ${t.cubicMeters}`)}
                ${renderStatCard('🌳', t.totalCarbonSaved, `${totalCarbonSaved.toFixed(0)} ${t.kgCO2e}`)}
            </div>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                <div class="flex flex-wrap gap-4 justify-between items-center mb-4">
                     <h3 class="text-xl font-semibold">${t.userManagement}</h3>
                     <input type="text" id="user-search-input" placeholder="${t.searchUsers}">
                </div>
                <div class="overflow-x-auto">
                    <table id="admin-user-table" class="w-full">
                        <thead>
                            <tr>
                                <th>${t.userName}</th>
                                <th>${t.userEmail}</th>
                                <th>${t.userPlan}</th>
                                <th>${t.userFields}</th>
                            </tr>
                        </thead>
                        <tbody id="admin-user-table-body">
                            <!-- User rows will be injected here -->
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="bg-white p-6 rounded-lg shadow-md">
                <h3 class="text-xl font-semibold mb-4">${t.subscriptionOverview}</h3>
                <div class="h-64"><canvas id="subscription-chart"></canvas></div>
            </div>
        </div>
    `;
    
    // Render chart and user table after main HTML is in DOM
    setTimeout(() => {
        renderSubscriptionChart(freeUsers, proUsers);
        renderUserTable(allUsersList);
        
        const searchInput = document.getElementById('user-search-input');
        searchInput?.addEventListener('input', (e) => {
            const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
            const filteredUsers = allUsersList.filter((user: any) => 
                user.name.toLowerCase().includes(searchTerm) || 
                (user.email && user.email.toLowerCase().includes(searchTerm))
            );
            renderUserTable(filteredUsers);
        });
    }, 0);
}

function renderSubscriptionChart(freeCount, proCount) {
    const canvas = document.getElementById('subscription-chart') as HTMLCanvasElement;
    if (!canvas || !canvas.getContext) return;

    const existingChart = Chart.getChart(canvas);
    if (existingChart) existingChart.destroy();
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Free Plan', 'Pro Plan'],
            datasets: [{
                label: 'Users',
                data: [freeCount, proCount],
                backgroundColor: ['#9CA3AF', '#2E7D32'],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
        }
    });
}

function renderUserTable(users) {
    const tableBody = document.getElementById('admin-user-table-body');
    if (!tableBody) return;
    
    const t = translations[state.lang];

    tableBody.innerHTML = users.map((user: any) => `
        <tr>
            <td>${user.name}</td>
            <td>${user.email || 'N/A'}</td>
            <td>
                 <span class="px-2 py-1 text-xs font-semibold rounded-full ${user.plan === 'Premium' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                    ${user.plan}
                 </span>
            </td>
            <td>${user.fields ? user.fields.length : 0}</td>
        </tr>
    `).join('');
}


function renderView() {
    // Hide all views first
    document.querySelectorAll('.view-container').forEach(view => {
        view.classList.add('hidden');
    });
    
    // Deactivate all nav links
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));

    // Show the current view
    const currentViewEl = document.getElementById(`${state.currentView}-view`);
    if (currentViewEl) {
        currentViewEl.classList.remove('hidden');
    }

    // Activate the current nav link on both desktop and mobile
    document.querySelectorAll(`.nav-link[data-view="${state.currentView}"]`).forEach(activeLink => {
        activeLink.classList.add('active');
    });

    // Render the content for the current view
    switch (state.currentView) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'fields':
            renderFields();
            break;
        case 'reports':
            renderReports();
            break;
        case 'community':
            renderCommunity();
            break;
        case 'profile':
            renderProfile();
            break;
        case 'plans':
            renderPlans();
            break;
        case 'admin':
            renderAdminPanel();
            break;
    }
}

function initializeAppForUser() {
    showAppView();
    applyUserSettings(state.currentUserEmail);
    updateLanguage(state.lang);
    updateWelcomeMessage();
    updatePlanStatus();
    // Conditionally show admin nav link
    document.querySelectorAll('.admin-nav-link').forEach(link => {
        (link as HTMLElement).style.display = state.isAdmin ? 'block' : 'none';
    });
    renderView();
}

/**
 * Main application initialization.
 */
function initApp() {
    // Set up mobile navigation
    setupMobileNav();

    // Set initial language and direction
    updateLanguage(state.lang);

    if (state.currentUserEmail && allUsers[state.currentUserEmail]) {
        state.currentUser = allUsers[state.currentUserEmail];
        state.isAdmin = !!state.currentUser.role && state.currentUser.role === 'admin';
        initializeAppForUser();
    } else {
        // No valid user session found, show the login screen.
        state.currentUser = null;
        state.currentUserEmail = null;
        state.isAdmin = false;
        renderAuth();
        showAuthView();
    }
}

function handleLogout() {
    // Hide admin link before clearing state
    document.querySelectorAll('.admin-nav-link').forEach(link => {
        (link as HTMLElement).style.display = 'none';
    });

    state.currentUser = null;
    state.currentUserEmail = null;
    state.isAdmin = false;

    if (state.planCountdownInterval) {
        clearInterval(state.planCountdownInterval);
        state.planCountdownInterval = null;
    }
    saveAppData(); // Save the logged-out state
    setAuthView('login'); // Reset to login view
    renderAuth();
    showAuthView();
}

// --- MOBILE NAVIGATION ---
function openMobileNav() {
    mobileNav.classList.add('open');
    mobileNavOverlay.classList.remove('hidden');
    document.body.classList.add('mobile-nav-open');
}

function closeMobileNav() {
    mobileNav.classList.remove('open');
    mobileNavOverlay.classList.add('hidden');
    document.body.classList.remove('mobile-nav-open');
}

function setupMobileNav() {
    // Clone desktop links to mobile nav
    const mobileNavContainer = mobileNav.querySelector('nav');
    mobileNavContainer.innerHTML = desktopNav.innerHTML;

    mobileMenuBtn.addEventListener('click', openMobileNav);
    mobileNavOverlay.addEventListener('click', closeMobileNav);
    
    // Add event listeners to newly cloned mobile nav links
    mobileNavContainer.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = (e.currentTarget as HTMLElement).dataset.view;
            if (view) {
                state.currentView = view;
                updateCurrentUserSetting('lastView', view);
                renderView();
                closeMobileNav(); // Close nav after selection
            }
        });
    });
}


// --- LANGUAGE & THEME ---
function updateLanguage(lang) {
    state.lang = lang;
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // Update static text content
    langSwitcher.textContent = t.switchLanguage;
    logoutButton.textContent = t.logout;

    // Update navigation links text on both desktop and mobile
    document.querySelectorAll('.nav-link').forEach(link => {
        const view = link.getAttribute('data-view');
        if (t[view]) {
            const icon = link.querySelector('span')?.outerHTML || '';
            link.innerHTML = `${icon} ${t[view]}`;
        }
    });

    // Update the welcome message if a user is logged in
    updateWelcomeMessage();
    // Re-render the current view to apply language changes
    if (state.currentUser) {
        renderView();
    } else {
        renderAuth();
    }
}


// --- EVENT LISTENERS ---
desktopNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = (e.currentTarget as HTMLElement).dataset.view;
        if (view) {
            state.currentView = view;
            updateCurrentUserSetting('lastView', view);
            renderView();
        }
    });
});

logoutButton.addEventListener('click', handleLogout);

langSwitcher.addEventListener('click', () => {
    const newLang = state.lang === 'en' ? 'ar' : 'en';
    updateCurrentUserSetting('lang', newLang);
    updateLanguage(newLang);
});


// --- INITIAL LOAD ---
document.addEventListener('DOMContentLoaded', () => {
    loadAppData();
    initApp();
});