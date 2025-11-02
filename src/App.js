import React, { useState, useEffect, useRef, useMemo } from 'react';
import Chart from 'chart.js/auto';

// --- Data Definitions ---

const NAV_PAGES = {
    HOME: 'home',
    PLANS: 'plans',
    ABOUT: 'about',
    LOGIN: 'login',
    SIGNUP: 'signup',
};

const problemData = [
  { icon: '🧠', title: 'Indoor Stress', description: 'Spending 8+ hours daily in sterile indoor environments leads to decreased focus and increased stress levels.' },
  { icon: '⏳', title: 'Maintenance Burden', description: 'Buying and caring for plants requires time, knowledge, and consistent effort that busy students simply don\'t have.' },
  { icon: '💰', title: 'Cost Barriers', description: 'Quality plants and decorative pots represent significant upfront costs for budget-conscious college students.' },
];

const pricingTiers = [
    { name: "Student Essential", price: "₹499/mo", period: "Monthly Rental", features: ["1 Desk Plant (Small/Medium)", "Weekly Vitality Check-ins", "Basic Ceramic Pot", "Quarterly Plant Swap"], isPopular: false },
    { name: "Faculty Premium", price: "₹899/mo", period: "Monthly Rental", features: ["2 Desk Plants (Medium/Large)", "Weekly Full Maintenance Service", "Premium Designer Pot", "Monthly Plant Rotation"], isPopular: true },
    { name: "Department Bulk", price: "Custom Quote", period: "Annual Contract", features: ["10+ Plants for Office/Lab", "Dedicated Account Manager", "Custom Eco-Pot Branding", "On-Demand Plant Rotation"], isPopular: false },
];

const costStructure = [
    { title: "Plant Procurement", description: "Bulk purchasing from local nurseries and growers ensures healthy, high-quality stock and low unit cost.", icon: "🌱" },
    { title: "Transportation & Ops", description: "Optimized, localized delivery and maintenance routes minimize logistics costs and environmental impact.", icon: "🚚" },
    { title: "Maintenance & Pots", description: "Low overhead on specialized supplies due to efficient resource management, ensuring healthy profit margins.", icon: "💰" },
];

const plantDetails = {
  succulents: {
    title: 'Drought-Resistant Beauties',
    description: 'Succulents thrive with minimal water and add instant charm to any workspace. Their unique shapes and colors make them a popular, low-maintenance choice.',
    placeholder: 'https://placehold.co/600x400/386641/FDFBF8?text=Succulents',
    alt: 'A variety of succulents on a desk',
  },
  snakePlants: {
    title: 'Air-Purifying Champions',
    description: 'Known for their resilience, Snake Plants tolerate low light and irregular watering schedules perfectly. They are excellent at filtering indoor air.',
    placeholder: 'https://placehold.co/600x400/A7C957/386641?text=Snake+Plant',
    alt: 'A snake plant in a modern pot',
  },
};

// --- Utility Components for Animation ---

// Component to apply a smooth fade-up/in effect to section content
const AnimatedSectionContent = ({ children, delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.1 }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) {
                observer.unobserve(ref.current);
            }
        };
    }, []);

    const style = {
        transition: `opacity 0.8s ease-out ${delay}s, transform 0.8s ease-out ${delay}s`,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
    };

    return <div ref={ref} style={style}>{children}</div>;
};

const SectionHeader = ({ title, subtitle, id }) => (
    <div id={id} className="text-center mb-12 pt-16 -mt-16">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#386641] drop-shadow-sm">{title}</h2>
        <p className="mt-2 text-gray-600 max-w-3xl mx-auto">{subtitle}</p>
    </div>
);

// --- Sub-Components (UI Elements) ---

const PriceCard = ({ tier, setCurrentPage }) => (
    <div className={`relative p-8 rounded-2xl transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] transform ${tier.isPopular ? 'bg-[#386641] text-white border-4 border-[#A7C957] shadow-2xl' : 'bg-white border border-gray-100 shadow-lg'}`}>
        {tier.isPopular && (
            <div className={`absolute top-0 right-0 -mt-3 -mr-3 px-3 py-1 text-xs font-bold rounded-full bg-[#A7C957] text-[#386641]`}>
                Most Popular
            </div>
        )}
        <h3 className="text-3xl font-extrabold mb-2">{tier.name}</h3>
        <p className={`text-xl font-semibold mb-6 ${tier.isPopular ? 'text-gray-200' : 'text-gray-500'}`}>{tier.period}</p>
        <div className="text-5xl font-extrabold mb-4">
            {tier.price.includes('Custom') ? (
                <span className={`block text-3xl font-bold pt-2 ${tier.isPopular ? 'text-[#A7C957]' : 'text-[#386641]'}`}>{tier.price}</span>
            ) : (
                <span className={`block ${tier.isPopular ? 'text-[#A7C957]' : 'text-[#386641]'}`}>{tier.price}</span>
            )}
        </div>
        <ul className="space-y-3 mb-8">
            {tier.features.map((feature, index) => (
                <li key={index} className="flex items-start text-sm">
                    <span className={`mr-2 ${tier.isPopular ? 'text-[#A7C957]' : 'text-[#386641]'}`}>✓</span>
                    {feature}
                </li>
            ))}
        </ul>
        <button 
            className={`w-full py-3 rounded-full text-lg font-bold transition-colors shadow-md ${tier.isPopular 
                ? 'bg-[#A7C957] text-[#386641] hover:bg-[#BCDE82] hover:scale-[1.02] transform' 
                : 'bg-[#EBF3DA] text-[#386641] hover:bg-[#D9E6C0]'}`}
            onClick={() => {
                if (!tier.price.includes('Custom')) {
                    setCurrentPage(NAV_PAGES.SIGNUP);
                } else {
                    alert('Please contact us for a custom quote!');
                }
            }}
        >
            {tier.price.includes('Custom') ? 'Request Quote' : 'Start Subscription'}
        </button>
    </div>
);

const BenefitsChart = () => {
    const chartRef = useRef(null);
    const canvasRef = useRef(null);
    const chartInstance = useRef(null);

    const chartData = useMemo(() => ({
        labels: ['Air Quality Boost (60%)', 'Focus Improvement (38%)', 'Stress Reduction (15%)'],
        data: [60, 38, 15],
    }), []);

    const initializeChart = (ctx) => {
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }
        
        chartInstance.current = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.labels,
                datasets: [{
                    label: 'Improvement (%)',
                    data: chartData.data,
                    backgroundColor: ['rgba(56, 102, 65, 0.9)', 'rgba(167, 201, 87, 0.9)', 'rgba(188, 222, 130, 0.9)'],
                    borderColor: '#386641',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                maintainAspectRatio: false,
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    x: { beginAtZero: true, max: 70, ticks: { callback: (value) => value + '%', color: '#4A4A4A' }, grid: { color: 'rgba(0, 0, 0, 0.05)' } },
                    y: { ticks: { font: { size: 14 }, color: '#4A4A4A' }, grid: { display: false } }
                },
                animation: { duration: 1500, easing: 'easeInOutQuart' }
            }
        });
    };

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const ctx = canvasRef.current.getContext('2d');
                    initializeChart(ctx);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        if (chartRef.current) {
            observer.observe(chartRef.current);
        }

        return () => {
            if (chartInstance.current) { chartInstance.current.destroy(); }
            if (chartRef.current) { observer.unobserve(chartRef.current); }
        };
    }, [chartData]);

    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-6">
                <SectionHeader 
                    title="Proven Benefits for Students"
                    subtitle="Scientific studies confirm the tangible improvements that indoor plants bring to academic and professional environments."
                />
                <AnimatedSectionContent delay={0.2}>
                    <div 
                        ref={chartRef} 
                        className="chart-container bg-white p-6 rounded-2xl shadow-2xl border border-gray-100 mx-auto w-full max-w-4xl h-[400px]"
                    >
                        <canvas ref={canvasRef} />
                    </div>
                </AnimatedSectionContent>
            </div>
        </section>
    );
};

// --- Page Content Components ---

const HomeContent = ({ scrollToSection }) => (
    <>
        <section id="hero" className="py-20 md:py-32 bg-gradient-to-br from-[#FDFBF8] to-[#F9FBEF]">
            <div className="container mx-auto px-6 text-center">
                <AnimatedSectionContent>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-[#386641] leading-tight drop-shadow-lg">
                        Breathe Life Into Your Workspace.
                    </h1>
                </AnimatedSectionContent>
                <AnimatedSectionContent delay={0.1}>
                    <p className="mt-4 text-lg md:text-xl text-gray-600 max-w-4xl mx-auto">
                        Bringing sustainable greenery to campus workspaces through innovative, hassle-free plant rental solutions. Focus on your goals, we'll handle the green stuff.
                    </p>
                </AnimatedSectionContent>
                <AnimatedSectionContent delay={0.2}>
                    <button 
                        onClick={() => scrollToSection('problem')}
                        className="mt-8 inline-block bg-[#A7C957] text-[#386641] font-bold px-10 py-4 rounded-full text-lg hover:bg-[#BCDE82] transition-transform duration-300 ease-in-out hover:scale-[1.05] shadow-xl"
                    >
                        See How It Works
                    </button>
                </AnimatedSectionContent>
            </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="py-20 bg-white">
            <div className="container mx-auto px-6">
                <SectionHeader title="The Problem We're Solving" subtitle="Long hours indoors lead to decreased focus and increased stress. We offer a simple remedy." />
                <div className="grid md:grid-cols-3 gap-8">
                    {problemData.map((item, index) => (
                        <AnimatedSectionContent key={index} delay={index * 0.1}>
                            <div 
                                className="text-center p-8 rounded-xl bg-gray-50 shadow-lg border-t-4 border-[#A7C957] transition-all duration-300 transform hover:shadow-2xl hover:-translate-y-1"
                            >
                                <div className="text-5xl mb-4 text-[#386641]">{item.icon}</div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.title}</h3>
                                <p className="text-gray-600 text-sm">{item.description}</p>
                            </div>
                        </AnimatedSectionContent>
                    ))}
                </div>
            </div>
        </section>
        
        {/* Cost Structure Section */}
        <section id="cost" className="py-20 bg-gray-50">
             <div className="container mx-auto px-6">
                <SectionHeader title="Sustainable Cost Structure" subtitle="Low overhead and smart procurement ensure healthy profit margins while keeping prices competitive." />
                 <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {costStructure.map((item, index) => (
                         <AnimatedSectionContent key={index} delay={index * 0.1}>
                            <div className="text-center p-6 rounded-xl border border-gray-200 shadow-md bg-white transition-all hover:border-[#A7C957]">
                                <div className="text-4xl mb-3 text-[#386641]">{item.icon}</div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.title}</h3>
                                <p className="text-gray-600 text-sm">{item.description}</p>
                            </div>
                        </AnimatedSectionContent>
                    ))}
                </div>
            </div>
        </section>
    </>
);

const PlansContent = ({ setCurrentPage }) => (
    <div className="py-20 bg-gradient-to-b from-[#F9FBEF] to-[#FDFBF8] min-h-[80vh]">
        <div className="container mx-auto px-6">
            <SectionHeader 
                title="Choose Your Green Subscription"
                subtitle="Select the plan that best fits your workspace needs and enjoy maintenance-free greenery from day one."
            />
            <div className="grid lg:grid-cols-3 gap-10 max-w-6xl mx-auto relative">
                {pricingTiers.map((tier, index) => (
                    <AnimatedSectionContent key={index} delay={index * 0.15}>
                        <PriceCard tier={tier} setCurrentPage={setCurrentPage} />
                    </AnimatedSectionContent>
                ))}
            </div>
            <p className="text-center mt-12 text-gray-600 text-sm">
                *All plans require a minimum 3-month commitment for new users. <button onClick={() => setCurrentPage(NAV_PAGES.ABOUT)} className="text-[#386641] font-semibold hover:underline">Read Terms & Conditions</button>.
            </p>
        </div>
    </div>
);

const AboutContent = () => (
    <div className="py-20 bg-white min-h-[80vh]">
        <div className="container mx-auto px-6">
            <SectionHeader 
                title="Our Commitment to Campus Wellness"
                subtitle="We believe that a healthier study environment is essential for academic success and mental clarity."
            />
            <AnimatedSectionContent>
                <div className="max-w-4xl mx-auto p-8 bg-gray-50 rounded-2xl shadow-xl text-lg text-gray-700 leading-relaxed border-l-8 border-[#A7C957]">
                    <p className="mb-4">
                        Plant-on-Desk Service was founded by students who understood the strain of long study sessions in dull rooms. Our mission is to transform sterile academic spaces into vibrant, life-affirming environments without adding burden to the busy student or faculty schedule.
                    </p>
                    <p>
                        Every plant is carefully selected for its air-purifying qualities and hardiness. We partner with local, sustainable nurseries to ensure ethical sourcing and minimum environmental impact in our supply chain. We're more than a service; we're a commitment to a greener, healthier campus.
                    </p>
                </div>
            </AnimatedSectionContent>
        </div>
    </div>
);

const LoginContent = ({ setCurrentPage }) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        alert("Mock Login Successful! Redirecting to Dashboard...");
        setCurrentPage(NAV_PAGES.HOME); 
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-2xl border-t-8 border-[#386641]">
                <AnimatedSectionContent>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Sign in to your account
                    </h2>
                </AnimatedSectionContent>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <AnimatedSectionContent delay={0.1}>
                            <input
                                id="email-address" name="email" type="email" autoComplete="email" required
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-lg focus:outline-none focus:ring-[#A7C957] focus:border-[#A7C957] focus:z-10 sm:text-sm transition-all"
                                placeholder="Email address"
                            />
                        </AnimatedSectionContent>
                        <AnimatedSectionContent delay={0.2}>
                            <input
                                id="password" name="password" type="password" autoComplete="current-password" required
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-lg focus:outline-none focus:ring-[#A7C957] focus:border-[#A7C957] focus:z-10 sm:text-sm transition-all"
                                placeholder="Password"
                            />
                        </AnimatedSectionContent>
                    </div>

                    <AnimatedSectionContent delay={0.3}>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#386641] hover:bg-[#2A4C30] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#A7C957] transition-all transform hover:scale-[1.01]"
                        >
                            Log In
                        </button>
                    </AnimatedSectionContent>
                </form>
                <AnimatedSectionContent delay={0.4}>
                    <div className="text-center text-sm text-gray-600">
                        Need an account?{' '}
                        <button onClick={() => setCurrentPage(NAV_PAGES.SIGNUP)} className="font-medium text-[#A7C957] hover:text-[#386641] transition-colors">
                            Sign Up
                        </button>
                    </div>
                </AnimatedSectionContent>
            </div>
        </div>
    );
};

const SignupContent = ({ setCurrentPage }) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        alert("Mock Sign Up Successful! Please check your email for verification.");
        setCurrentPage(NAV_PAGES.LOGIN); 
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-2xl border-t-8 border-[#A7C957]">
                <AnimatedSectionContent>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Create Your Account
                    </h2>
                </AnimatedSectionContent>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <AnimatedSectionContent delay={0.1}>
                             <input
                                id="full-name" name="name" type="text" required
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-lg focus:outline-none focus:ring-[#A7C957] focus:border-[#A7C957] focus:z-10 sm:text-sm transition-all"
                                placeholder="Full Name"
                            />
                        </AnimatedSectionContent>
                        <AnimatedSectionContent delay={0.2}>
                            <input
                                id="signup-email" name="email" type="email" autoComplete="email" required
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-[#A7C957] focus:border-[#A7C957] focus:z-10 sm:text-sm transition-all"
                                placeholder="Campus Email address"
                            />
                        </AnimatedSectionContent>
                        <AnimatedSectionContent delay={0.3}>
                            <input
                                id="signup-password" name="password" type="password" autoComplete="new-password" required
                                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-lg focus:outline-none focus:ring-[#A7C957] focus:border-[#A7C957] focus:z-10 sm:text-sm transition-all"
                                placeholder="Password (min 6 characters)"
                            />
                        </AnimatedSectionContent>
                    </div>
                    
                    <AnimatedSectionContent delay={0.4}>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#A7C957] hover:bg-[#BCDE82] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#386641] transition-all transform hover:scale-[1.01]"
                        >
                            Sign Up
                        </button>
                    </AnimatedSectionContent>
                </form>
                <AnimatedSectionContent delay={0.5}>
                    <div className="text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <button onClick={() => setCurrentPage(NAV_PAGES.LOGIN)} className="font-medium text-[#386641] hover:text-[#A7C957] transition-colors">
                            Log In
                        </button>
                    </div>
                </AnimatedSectionContent>
            </div>
        </div>
    );
};


// --- Main Layout Components ---

const Header = ({ currentPage, setCurrentPage, scrollToSection }) => {
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { name: 'Home', page: NAV_PAGES.HOME },
        { name: 'Plans & Pricing', page: NAV_PAGES.PLANS },
        { name: 'About Us', page: NAV_PAGES.ABOUT },
    ];

    const handleNavClick = (page, sectionId) => {
        if (page !== currentPage) {
            setCurrentPage(page);
        }
        if (sectionId) {
            setTimeout(() => scrollToSection(sectionId), 100); 
        }
        setIsOpen(false);
    };

    const getLinkClass = (page) => 
        `font-semibold transition-colors py-2 px-1 ${
            currentPage === page ? 'text-[#386641] border-b-2 border-[#A7C957]' : 'text-gray-600 hover:text-[#386641] hover:border-b-2 hover:border-transparent'
        }`;

    return (
        <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-lg border-b border-gray-100">
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <button onClick={() => setCurrentPage(NAV_PAGES.HOME)} className="text-2xl font-bold text-[#386641] transition-colors hover:text-[#2A4C30] transform hover:scale-[1.03]">
                    Plant-on-Desk 🌿
                </button>
                <div className="hidden md:flex space-x-8 items-center">
                    {navItems.map(item => (
                        <button key={item.page} onClick={() => handleNavClick(item.page)} className={getLinkClass(item.page)}>
                            {item.name}
                        </button>
                    ))}
                    <button 
                        onClick={() => handleNavClick(NAV_PAGES.LOGIN)}
                        className="text-gray-600 hover:text-[#386641] font-semibold transition-colors"
                    >
                        Login
                    </button>
                    <button 
                        onClick={() => handleNavClick(NAV_PAGES.SIGNUP)}
                        className="bg-[#A7C957] text-[#386641] px-5 py-2.5 rounded-full font-bold hover:bg-[#BCDE82] transition-transform duration-300 ease-in-out hover:scale-105 shadow-md"
                    >
                        Sign Up
                    </button>
                </div>
                <button className="md:hidden text-2xl text-[#386641]" onClick={() => setIsOpen(!isOpen)}>{isOpen ? '✕' : '☰'}</button>
            </nav>
            {isOpen && (
                <div className="md:hidden px-6 pb-4 border-t border-gray-100 space-y-2">
                    {navItems.map(item => (
                        <button key={item.page} onClick={() => handleNavClick(item.page)} className="block w-full text-left py-2 text-gray-600 hover:text-[#386641]">
                            {item.name}
                        </button>
                    ))}
                    <button onClick={() => handleNavClick(NAV_PAGES.LOGIN)} className="block w-full text-left py-2 text-gray-600 hover:text-[#386641]">Login</button>
                    <button onClick={() => handleNavClick(NAV_PAGES.SIGNUP)} className="block w-full mt-2 bg-[#A7C957] text-[#386641] text-center px-4 py-2 rounded-full font-bold">Sign Up</button>
                </div>
            )}
        </header>
    );
};

const Footer = ({ setCurrentPage }) => (
    <footer className="bg-[#386641] text-white pt-12">
        <div className="container mx-auto px-6 pb-8 border-b border-green-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {/* Column 1: Logo & Mission */}
                <div className="space-y-4 col-span-2 md:col-span-1">
                    <h4 className="text-2xl font-bold text-[#A7C957]">Plant-on-Desk</h4>
                    <p className="text-sm text-green-200">
                        Green Innovation for Campus Wellness. We are dedicated to creating healthier and more focused academic environments, one desk at a time.
                    </p>
                </div>

                {/* Column 2: Quick Links */}
                <div>
                    <h5 className="text-lg font-semibold mb-4 border-b border-green-600 pb-1">Quick Links</h5>
                    <ul className="space-y-2 text-sm text-green-200">
                        <li><button onClick={() => setCurrentPage(NAV_PAGES.HOME)} className="hover:text-white transition-colors">Home</button></li>
                        <li><button onClick={() => setCurrentPage(NAV_PAGES.PLANS)} className="hover:text-white transition-colors">Pricing</button></li>
                        <li><button onClick={() => setCurrentPage(NAV_PAGES.ABOUT)} className="hover:text-white transition-colors">About Us</button></li>
                        <li><button onClick={() => setCurrentPage(NAV_PAGES.LOGIN)} className="hover:text-white transition-colors">Login</button></li>
                    </ul>
                </div>

                {/* Column 3: Support & Legal */}
                <div>
                    <h5 className="text-lg font-semibold mb-4 border-b border-green-600 pb-1">Support</h5>
                    <ul className="space-y-2 text-sm text-green-200">
                        <li><a href="#" onClick={() => alert("Help center page requested.")} className="hover:text-white transition-colors">Help Center</a></li>
                        <li><a href="#" onClick={() => alert("FAQ page requested.")} className="hover:text-white transition-colors">FAQ</a></li>
                        <li><a href="#" onClick={() => alert("Terms of Service page requested.")} className="hover:text-white transition-colors">Terms of Service</a></li>
                        <li><a href="#" onClick={() => alert("Privacy Policy page requested.")} className="hover:text-white transition-colors">Privacy Policy</a></li>
                    </ul>
                </div>

                {/* Column 4: Contact Info */}
                <div>
                    <h5 className="text-lg font-semibold mb-4 border-b border-green-600 pb-1">Get In Touch</h5>
                    <div className="space-y-2 text-sm text-green-200">
                        <p><strong>Email:</strong> <a href="mailto:info@plantondesks.com" className="hover:text-white">support@plantondesks.com</a></p>
                        <p><strong>Phone:</strong> +91 98765 43210</p>
                        <p><strong>Operations:</strong> Campus Hub, Major University, Bangalore, India</p>
                    </div>
                </div>
            </div>
        </div>
        <div className="py-4 text-center text-sm text-green-300">
            &copy; 2025 Plant-on-Desk Service. All rights reserved. 🌱
        </div>
    </footer>
);

const PlantTabSection = () => {
    const [activePlant, setActivePlant] = useState('succulents');
    const currentPlant = plantDetails[activePlant];

    const getTabClass = (plantKey) => 
        `plant-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-300 ${
            activePlant === plantKey
                ? 'border-[#386641] text-[#386641] font-bold'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300 border-transparent'
        }`;

    return (
        <AnimatedSectionContent delay={0.1}>
            <div className="max-w-4xl mx-auto">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {Object.keys(plantDetails).map(key => (
                            <button 
                                key={key}
                                className={getTabClass(key)} 
                                onClick={() => setActivePlant(key)}
                            >
                                {key.split(/(?=[A-Z])/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="mt-8 p-6 bg-gray-50 rounded-xl shadow-inner transition-all duration-500">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        <img 
                            src={currentPlant.placeholder} 
                            alt={currentPlant.alt} 
                            className="rounded-lg shadow-xl w-full h-auto object-cover transition-opacity duration-500 hover:shadow-2xl"
                            onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/CCCCCC/333333?text=Plant+Image+Error"; }}
                        />
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800">{currentPlant.title}</h3>
                            <p className="mt-3 text-gray-600">{currentPlant.description}</p>
                        </div>
                    </div>
                </div>
            </div>
        </AnimatedSectionContent>
    );
};


// --- App Component ---

const App = () => {
    // State to manage the current "page" view
    const [currentPage, setCurrentPage] = useState(NAV_PAGES.HOME);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const renderContent = () => {
        switch (currentPage) {
            case NAV_PAGES.PLANS:
                return <PlansContent setCurrentPage={setCurrentPage} />;
            case NAV_PAGES.ABOUT:
                return <AboutContent />;
            case NAV_PAGES.LOGIN:
                return <LoginContent setCurrentPage={setCurrentPage} />;
            case NAV_PAGES.SIGNUP:
                return <SignupContent setCurrentPage={setCurrentPage} />;
            case NAV_PAGES.HOME:
            default:
                return (
                    <>
                        <HomeContent scrollToSection={scrollToSection} />
                        <BenefitsChart />
                        <section id="plants" className="py-20 bg-white">
                             <div className="container mx-auto px-6">
                                <SectionHeader 
                                    title="Perfect Plants for Student Life"
                                    subtitle="We've selected only the most resilient and beneficial varieties that thrive in indoor, low-light environments."
                                />
                                <PlantTabSection />
                            </div>
                        </section>
                    </>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFBF8] antialiased">
            <Header currentPage={currentPage} setCurrentPage={setCurrentPage} scrollToSection={scrollToSection} />
            <main>
                {renderContent()}
            </main>
            <Footer setCurrentPage={setCurrentPage} />
        </div>
    );
};

export default App;
