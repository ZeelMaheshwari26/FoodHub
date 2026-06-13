import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Menu as MenuIcon, 
  X, 
  Instagram, 
  Facebook, 
  Twitter, 
  MapPin, 
  Phone, 
  Clock,
  ArrowRight,
  Leaf,
  Plus,
  Minus,
  Trash2
} from 'lucide-react';
import { Dish, Page } from './types';
import { MENU_ITEMS } from './constants';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('home');
  const [cart, setCart] = useState<{ dish: Dish; quantity: number }[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const addToCart = (dish: Dish) => {
    setCart(prev => {
      const existing = prev.find(item => item.dish.id === dish.id);
      if (existing) {
        return prev.map(item => 
          item.dish.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
  };

  const removeFromCart = (dishId: string) => {
    setCart(prev => prev.filter(item => item.dish.id !== dishId));
  };

  const updateQuantity = (dishId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.dish.id === dishId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);

  const navigate = (page: Page) => {
    setActivePage(page);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navbar */}
      <Header 
        activePage={activePage} 
        navigate={navigate} 
        scrolled={scrolled} 
        isMenuOpen={isMenuOpen} 
        setIsMenuOpen={setIsMenuOpen}
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
      />

      {/* Main Content */}
      <main className="flex-grow pt-20">
        <AnimatePresence mode="wait">
          {activePage === 'home' && <Home key="home" navigate={navigate} />}
          {activePage === 'menu' && <MenuPage key="menu" addToCart={addToCart} navigate={navigate} />}
          {activePage === 'about' && <About key="about" />}
          {activePage === 'contact' && <Contact key="contact" />}
          {activePage === 'order' && (
            <Order 
              key="order" 
              cart={cart} 
              total={cartTotal} 
              updateQuantity={updateQuantity} 
              removeFromCart={removeFromCart}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer navigate={navigate} />

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-50 bg-brand-cream flex flex-col items-center justify-center space-y-8 text-3xl font-serif"
          >
            <button 
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-8 right-8 p-2 text-brand-ink"
            >
              <X size={32} />
            </button>
            {['home', 'menu', 'about', 'contact', 'order'].map((page) => (
              <button 
                key={page}
                onClick={() => navigate(page as Page)}
                className={`capitalize ${activePage === page ? 'text-brand-terracotta underline underline-offset-8' : 'text-brand-ink opacity-70'}`}
              >
                {page}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Header: React.FC<{ 
  activePage: Page; 
  navigate: (p: Page) => void; 
  scrolled: boolean; 
  isMenuOpen: boolean; 
  setIsMenuOpen: (o: boolean) => void;
  cartCount: number;
}> = ({ activePage, navigate, scrolled, isMenuOpen, setIsMenuOpen, cartCount }) => (
      <header 
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled ? 'bg-brand-cream/80 backdrop-blur-md h-20 border-b border-brand-beige shadow-sm' : 'bg-transparent h-24'
        }`}
      >
        <div className="max-w-7xl mx-auto px-12 h-full flex items-center justify-between">
          <button onClick={() => navigate('home')} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-sage rounded-full" />
            <span className="font-serif text-2xl italic font-semibold tracking-tight text-brand-ink">Delicious Food</span>
          </button>

          <nav className="hidden md:flex items-center space-x-10 text-xs uppercase tracking-[0.2em] font-medium">
            {['home', 'menu', 'about', 'contact'].map((page) => (
              <button 
                key={page}
                onClick={() => navigate(page as Page)}
                className={`transition-all pb-1 ${
                  activePage === page ? 'text-brand-sage border-b border-brand-sage' : 'text-brand-ink hover:opacity-60'
                }`}
              >
                {page}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-8">
            <button 
              onClick={() => navigate('order')}
              className="relative p-2 text-brand-ink hover:text-brand-bronze transition-colors"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-bronze text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => navigate('menu')}
              className="hidden md:block px-6 py-3 bg-brand-ink text-white text-[10px] uppercase tracking-widest hover:bg-brand-sage transition-all"
            >
              Order Now
            </button>
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="md:hidden p-2 text-brand-ink"
            >
              <MenuIcon size={24} />
            </button>
          </div>
        </div>
      </header>
);

const Home: React.FC<{ navigate: (p: Page) => void }> = ({ navigate }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="space-y-32 mb-32"
  >
    {/* Hero Section */}
    <section className="relative h-[85vh] flex items-center justify-center bg-[#F7F3EB] border-b border-brand-beige overflow-hidden">
      {/* Abstract Geometric Background Elements */}
      <div className="absolute top-20 left-20 w-48 h-48 border border-brand-beige rounded-full opacity-50" />
      <div className="absolute bottom-20 right-[-60px] w-96 h-96 bg-brand-sage rounded-full opacity-5" />
      
      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.span 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-[10px] uppercase tracking-[0.4em] text-brand-bronze font-semibold mb-8 block"
        >
          Summer Collection 2024
        </motion.span>
        <motion.h1 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-6xl md:text-8xl font-serif italic leading-[1.1] mb-10 text-brand-ink"
        >
          Honest food, <br /> <span className="text-brand-sage font-normal">Wildly crafted.</span>
        </motion.h1>
        <motion.p 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="max-w-md mx-auto text-sm text-brand-grey leading-relaxed mb-12"
        >
          Experience a symphony of seasonal ingredients sourced from local artisans and served with cinematic flair in the heart of the city.
        </motion.p>
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center"
        >
          <button 
            onClick={() => navigate('menu')}
            className="px-12 py-5 bg-brand-bronze text-white text-xs uppercase tracking-widest font-bold shadow-2xl shadow-brand-bronze/20 hover:translate-y-[-4px] transition-all duration-300"
          >
            Order Now
          </button>
        </motion.div>
      </div>

      <div className="absolute bottom-12 left-0 w-full px-12 flex justify-between items-end text-brand-grey">
        <div className="text-[9px] uppercase tracking-widest leading-loose">
          Est. 1994 — <br/> Michelin Recommended
        </div>
        <div className="w-px h-16 bg-brand-beige" />
        <div className="text-[9px] uppercase tracking-widest leading-loose text-right">
          Mon-Sat 12:00 - 23:00 <br/> Sun 12:00 - 18:00
        </div>
      </div>
    </section>

    {/* Philosophy / Features section */}
    <section className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-16">
      {[
        { title: 'Fresh Ingredients', desc: 'Sourced daily from local organic farms to ensure the highest quality and taste.', icon: <Leaf className="text-brand-sage" /> },
        { title: 'Artisanal Preparation', desc: 'Every dish is a masterpiece, crafted with passion and precision by our expert chefs.', icon: <ShoppingBag className="text-brand-terracotta" /> },
        { title: 'Exquisite Ambiance', desc: 'A perfect blend of luxury and comfort designed for unforgettable moments.', icon: <Clock className="text-brand-gold" /> }
      ].map((item, i) => (
        <motion.div 
          key={i}
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.2 }}
          className="text-center space-y-6 group"
        >
          <div className="w-16 h-16 mx-auto glass flex items-center justify-center rounded-2xl group-hover:rotate-12 transition-transform duration-500">
            {item.icon}
          </div>
          <h3 className="text-2xl font-serif font-semibold">{item.title}</h3>
          <p className="text-brand-ink/60 leading-relaxed">{item.desc}</p>
        </motion.div>
      ))}
    </section>

    {/* Featured Dish Section */}
    <section className="bg-brand-sage/5 py-32">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="aspect-[4/5] bg-brand-gold/20 oval-mask overflow-hidden">
            <img 
              src={MENU_ITEMS[0].image}
              alt="Featured Dish"
              className="w-full h-full object-cover mix-blend-multiply opacity-90"
            />
          </div>
          <div className="absolute -bottom-10 -right-10 bg-white p-10 glass rounded-3xl shadow-2xl space-y-4 max-w-xs hidden md:block">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase font-bold tracking-widest text-brand-gold">Signature Dish</span>
              <Leaf size={14} className="text-green-600" />
            </div>
            <h4 className="text-2xl font-serif font-bold">{MENU_ITEMS[0].name}</h4>
            <p className="text-sm text-brand-ink/60 leading-relaxed font-medium">Our handcrafted bruschetta features sun-ripened tomatoes and heritage garlic.</p>
            <div className="flex justify-between items-center pt-2">
              <span className="text-xl font-serif font-bold text-brand-terracotta">${MENU_ITEMS[0].price}</span>
              <button onClick={() => navigate('menu')} className="text-brand-ink hover:text-brand-terracotta transition-colors">
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </motion.div>

        <div className="space-y-8">
          <h2 className="text-5xl md:text-7xl font-serif font-light leading-tight">
            Crafted with <br /> <span className="italic font-normal">Authentic Soul</span>
          </h2>
          <p className="text-brand-ink/70 text-lg leading-relaxed max-w-lg">
            At Delicious Food, we believe that cooking is a form of art. Our culinary team led by Chef Maria Rossi explores the boundaries of traditional flavors, bringing you a menu that is both nostalgic and avant-garde.
          </p>
          <div className="pt-6">
            <button 
              onClick={() => navigate('about')}
              className="group flex items-center space-x-4 text-brand-ink hover:text-brand-terracotta transition-colors uppercase tracking-[0.2em] font-bold text-sm"
            >
              <span>Explore Our Traditions</span>
              <div className="w-12 h-[1px] bg-brand-ink group-hover:bg-brand-terracotta group-hover:w-16 transition-all" />
            </button>
          </div>
        </div>
      </div>
    </section>
  </motion.div>
);

const MenuPage: React.FC<{ addToCart: (d: Dish) => void; navigate: (p: Page) => void }> = ({ addToCart, navigate }) => {
  const [filter, setFilter] = useState<'All' | 'Appetizer' | 'Main Course' | 'Dessert'>('All');
  
  const filteredItems = filter === 'All' ? MENU_ITEMS : MENU_ITEMS.filter(item => item.category === filter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-6 py-20"
    >
      <div className="text-center space-y-6 mb-20">
        <h1 className="text-6xl md:text-8xl font-serif font-light italic">The Menu</h1>
        <p className="text-brand-ink/60 uppercase tracking-[0.3em] text-sm font-bold">A Curated Culinary Journey</p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap justify-center gap-6 mb-20 text-xs uppercase tracking-widest font-bold">
        {['All', 'Appetizer', 'Main Course', 'Dessert'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat as any)}
            className={`px-8 py-3 rounded-full border transition-all duration-300 ${
              filter === cat 
                ? 'bg-brand-ink text-white border-brand-ink shadow-lg scale-110' 
                : 'border-brand-ink/10 text-brand-ink/50 hover:border-brand-ink/30'
            }`}
          >
            {cat}s
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              whileHover={{ y: -10 }}
              className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-brand-ink/5 border border-white/50 group"
            >
              <div className="aspect-[4/3] rounded-[2rem] overflow-hidden mb-6 relative">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                {item.isVegetarian && (
                  <div className="absolute top-4 left-4 glass p-2 rounded-xl text-green-700">
                    <Leaf size={16} />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-start pt-2">
                  <h3 className="text-sm uppercase font-semibold tracking-wider text-brand-ink group-hover:text-brand-sage transition-colors">{item.name}</h3>
                  <span className="font-serif italic text-brand-bronze">${item.price}</span>
                </div>
                <p className="text-[11px] text-brand-grey leading-relaxed h-12 overflow-hidden">{item.description}</p>
                <div className="pt-4 flex items-center justify-between border-t border-brand-beige">
                  <button 
                    onClick={() => addToCart(item)}
                    className="flex-grow text-[9px] uppercase tracking-[0.2em] font-bold text-brand-ink hover:text-brand-bronze transition-all"
                  >
                    Add to Cart
                  </button>
                  <button 
                    onClick={() => navigate('order')}
                    className="ml-4 w-8 h-8 flex items-center justify-center border border-brand-ink rounded-full hover:bg-brand-ink hover:text-white transition-all transform active:scale-95"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const About: React.FC = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="pb-32"
  >
    <section className="h-[60vh] relative flex items-center justify-center pt-20">
      <div className="absolute inset-0 grayscale brightness-50">
        <img 
          src="https://images.pexels.com/photos/1460860/pexels-photo-1460860.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
          alt="Kitchen"
          className="w-full h-full object-cover"
        />
      </div>
      <h1 className="relative z-10 text-7xl md:text-[10vw] font-serif text-white font-light tracking-tighter italic">Our Heritage</h1>
    </section>

    <div className="max-w-4xl mx-auto px-6 py-32 space-y-20">
      <div className="grid md:grid-cols-5 gap-12 items-baseline">
        <div className="md:col-span-2 text-brand-bronze">
          <span className="text-xs font-bold uppercase tracking-[0.4em] mb-4 block">The Roots</span>
          <h2 className="text-4xl font-serif italic">Humility & Excellence</h2>
        </div>
        <div className="md:col-span-3 space-y-6 text-brand-ink/80 leading-relaxed text-lg font-light">
          <p>Founded in the heart of the culinary district, Delicious Food began as a small family-run bistro with only four tables and a dream.</p>
          <p>Our founder, Grandpa Antonio, believed that the secret ingredient to any great dish was time—time to let flavors mature, time to source the perfect olive oil, and time to share a meal with loved ones.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-12 items-baseline">
        <div className="md:col-span-2 text-brand-sage md:order-last">
          <span className="text-xs font-bold uppercase tracking-[0.4em] mb-4 block">The Vision</span>
          <h2 className="text-4xl font-serif italic">Modern Alchemy</h2>
        </div>
        <div className="md:col-span-3 space-y-6 text-brand-ink/80 leading-relaxed text-lg font-light">
          <p>Today, we carry that legacy forward by blending traditional methods with contemporary techniques. We don't just serve food; we serve memories on a plate.</p>
          <p>Our kitchen is a laboratory of taste, where seasonal ingredients meet unbridled creativity to bring you a dining experience unlike any other.</p>
        </div>
      </div>
    </div>
  </motion.div>
);

const Contact: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    className="max-w-7xl mx-auto px-6 py-20"
  >
    <div className="text-center mb-20">
      <h1 className="text-6xl md:text-8xl font-serif font-light mb-6">Contact Us</h1>
      <p className="text-brand-ink/60 uppercase tracking-[0.3em] text-sm font-bold">We'd love to hear from you</p>
    </div>

    <div className="grid md:grid-cols-2 gap-20">
      <div className="space-y-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-widest text-brand-bronze">Location</h3>
            <p className="text-lg font-serif">123 Gourmet Lane, <br />Epicurea, State 54321</p>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-widest text-brand-bronze">Hours</h3>
            <p className="font-serif">Mon - Thu: 11am - 10pm <br />Fri - Sun: 11am - 11pm</p>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-widest text-brand-bronze">Reservation</h3>
            <p className="font-serif text-xl">+1 (555) 012-3456 <br />book@delicious.com</p>
          </div>
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-widest text-brand-bronze">Follow</h3>
            <div className="flex space-x-4 pt-2">
              <Instagram size={20} className="hover:text-brand-bronze cursor-pointer transition-colors" />
              <Facebook size={20} className="hover:text-brand-bronze cursor-pointer transition-colors" />
              <Twitter size={20} className="hover:text-brand-bronze cursor-pointer transition-colors" />
            </div>
          </div>
        </div>

        <div className="glass aspect-video rounded-3xl overflow-hidden grayscale">
          <img 
            src="https://images.pexels.com/photos/789327/pexels-photo-789327.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
            alt="Map Mockup" 
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="bg-brand-ink text-white p-4 rounded-full shadow-2xl scale-110">
                <MapPin size={32} />
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-brand-ink/5 border border-white/50">
        <form className="space-y-8">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">First Name</label>
              <input type="text" className="w-full border-b border-brand-beige py-3 focus:outline-none focus:border-brand-sage transition-colors bg-transparent" />
            </div>
            <div className="space-y-2 text-left">
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Last Name</label>
              <input type="text" className="w-full border-b border-brand-beige py-3 focus:outline-none focus:border-brand-sage transition-colors bg-transparent" />
            </div>
          </div>
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Email Address</label>
            <input type="email" className="w-full border-b border-brand-beige py-3 focus:outline-none focus:border-brand-sage transition-colors bg-transparent" />
          </div>
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Message</label>
            <textarea rows={4} className="w-full border-b border-brand-beige py-3 focus:outline-none focus:border-brand-sage transition-colors bg-transparent resize-none" />
          </div>
          <button className="w-full bg-brand-ink text-white py-5 rounded-none text-xs font-bold uppercase tracking-[0.3em] hover:bg-brand-sage transition-all transform active:scale-[0.98] shadow-xl shadow-brand-ink/10">
            Submit Inquiry
          </button>
        </form>
      </div>
    </div>
  </motion.div>
);

const Order: React.FC<{ 
  cart: { dish: Dish; quantity: number }[]; 
  total: number;
  updateQuantity: (id: string, d: number) => void;
  removeFromCart: (id: string) => void;
}> = ({ cart, total, updateQuantity, removeFromCart }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0 }}
    className="max-w-7xl mx-auto px-6 py-20 h-full"
  >
    <div className="grid lg:grid-cols-3 gap-16 h-full">
      <div className="lg:col-span-2 space-y-10">
        <h1 className="text-5xl font-serif italic">Your Selection</h1>
        
        {cart.length === 0 ? (
          <div className="py-20 text-center space-y-6 bg-brand-ink/5 rounded-[3rem] border border-dashed border-brand-ink/10">
            <ShoppingBag size={48} className="mx-auto opacity-20" />
            <p className="text-brand-ink/40 font-medium">Your cart is currently empty of delights.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {cart.map((item) => (
              <motion.div 
                layout
                key={item.dish.id}
                className="flex items-center space-x-6 bg-white p-4 rounded-3xl shadow-sm border border-brand-ink/5"
              >
                <img src={item.dish.image} className="w-24 h-24 rounded-2xl object-cover" alt={item.dish.name} />
                <div className="flex-grow">
                  <h3 className="text-lg font-serif font-bold">{item.dish.name}</h3>
                  <p className="text-brand-bronze italic font-serif">${item.dish.price}</p>
                </div>
                <div className="flex items-center space-x-4 border border-brand-beige p-2 rounded-full">
                  <button onClick={() => updateQuantity(item.dish.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-brand-beige rounded-full transition-colors">
                    <Minus size={12} />
                  </button>
                  <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.dish.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-brand-beige rounded-full transition-colors">
                    <Plus size={12} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.dish.id)}
                  className="p-3 text-brand-ink/20 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div className="bg-brand-ink text-white p-10 rounded-none shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
          <h2 className="text-3xl font-serif italic mb-10">Order Summary</h2>
          <div className="space-y-6">
            <div className="flex justify-between text-white/60">
              <span className="text-[10px] uppercase font-bold tracking-widest">Subtotal</span>
              <span className="font-medium font-serif">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span className="text-[10px] uppercase font-bold tracking-widest">Service Fee</span>
              <span className="font-medium font-serif">${(total * 0.05).toFixed(2)}</span>
            </div>
            <div className="h-[px] bg-white/10" />
            <div className="flex justify-between items-baseline">
              <span className="text-[10px] uppercase font-bold tracking-widest">Total</span>
              <span className="text-4xl font-serif font-bold text-brand-bronze">${(total * 1.05).toFixed(2)}</span>
            </div>
          </div>
          <button className="w-full mt-12 bg-brand-bronze text-white py-5 rounded-none text-xs font-bold uppercase tracking-[0.3em] hover:bg-brand-sage transition-all transform active:scale-95 shadow-xl shadow-brand-bronze/20">
            Checkout Now
          </button>
        </div>

        <div className="p-8 border border-brand-beige rounded-none space-y-6">
          <div className="flex items-center space-x-4">
             <Clock className="text-brand-sage" size={20} />
             <div>
                <p className="text-[10px] uppercase font-bold tracking-widest opacity-40">Estimated Prep Time</p>
                <p className="font-bold text-sm">25 - 35 Minutes</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const Footer: React.FC<{ navigate: (p: Page) => void }> = ({ navigate }) => (
    <footer className="bg-brand-ink text-white py-16">
      <div className="max-w-7xl mx-auto px-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-brand-sage rounded-full" />
          <span className="font-serif text-lg tracking-widest uppercase opacity-80">Delicious Food Gastronomy</span>
        </div>
        
        <div className="flex gap-10">
          <a href="#" className="text-[10px] uppercase tracking-widest hover:opacity-100 transition-opacity opacity-60">Instagram</a>
          <a href="#" className="text-[10px] uppercase tracking-widest hover:opacity-100 transition-opacity opacity-60">Facebook</a>
          <button onClick={() => navigate('contact')} className="text-[10px] uppercase tracking-widest hover:opacity-100 transition-opacity opacity-60">Contact</button>
        </div>

        <p className="text-[9px] uppercase tracking-widest opacity-40">&copy; 2024 Delicious Food</p>
      </div>
    </footer>
);

export default App;
