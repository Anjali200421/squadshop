import { useRouter } from 'next/router';
import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import ControlBar from '../../components/ControlBar';
import RequestNotification from '../../components/RequestNotification';
import ShoppingPage from '../../components/ShoppingPage';
import ChatWindow from '../../components/ChatWindow';
import ReactionButtons from '../../components/ReactionButtons';
import LiveReactionsOverlay from '../../components/LiveReactionsOverlay';
import SharedPanel from '../../components/SharedPanel';

// --- UPDATED CODE ---
// The socket URL is now read from an environment variable for deployment flexibility.
const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;
const socket = io(SERVER_URL, { autoConnect: false });

export default function SessionPage() {
    const router = useRouter();
    const { roomId, theme: themeFromQuery } = router.query;
    const shoppingPageRef = useRef(null);

    // --- YOUR EXISTING STATE (UNCHANGED) ---
    const [myId, setMyId] = useState('');
    const [controllerId, setControllerId] = useState('');
    const [controllerName, setControllerName] = useState('');
    const [requestorId, setRequestorId] = useState(null);
    const [requestorName, setRequestorName] = useState('');
    const [theme, setTheme] = useState('Casual');
    const [members, setMembers] = useState([]);
    const [sharedWishlist, setSharedWishlist] = useState([]);
    const [sharedCart, setSharedCart] = useState([]);
    const [products, setProducts] = useState([]);
    const [isLoadingProducts, setIsLoadingProducts] = useState(true);

    const isController = myId === controllerId;
    const controllerIdRef = useRef(controllerId);
    useEffect(() => { controllerIdRef.current = controllerId; }, [controllerId]);
    
    // --- YOUR EXISTING LOGIC TO FETCH PRODUCTS (UNCHANGED) ---
    useEffect(() => {
        if (!themeFromQuery) return;

        const fetchProducts = async () => {
            setIsLoadingProducts(true);
            const baseUrl = 'https://fakestoreapi.com/products';
            let finalUrl = baseUrl;

            const lowerTheme = themeFromQuery.toLowerCase();

            if (lowerTheme.includes('electronic')) {
                finalUrl += '/category/electronics';
            } else if (lowerTheme.includes('jewel')) {
                finalUrl += '/category/jewelery';
            } else if (lowerTheme.includes('men') || lowerTheme.includes('man')) {
                finalUrl += "/category/men's clothing";
            } else if (lowerTheme.includes('women') || lowerTheme.includes('woman') || lowerTheme.includes('fashion')) {
                finalUrl += "/category/women's clothing";
            }
            
            try {
                const response = await fetch(finalUrl);
                const data = await response.json();
                setProducts(data);
            } catch (error) {
                console.error("Failed to fetch products:", error);
                setProducts([]);
            } finally {
                setIsLoadingProducts(false);
            }
        };

        fetchProducts();
    }, [themeFromQuery]);


    // --- YOUR EXISTING EFFECT FOR SOCKETS & USERNAME PROMPT (UNCHANGED) ---
    useEffect(() => {
        if (!router.isReady) return;

        const currentUserId = localStorage.getItem('userId') || `user_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem('userId', currentUserId);
        setMyId(currentUserId);

        let username = localStorage.getItem('squad_user_name');
        if (!username || !username.trim()) {
            username = window.prompt("Please enter your name to join:", "");
            if (!username || !username.trim()) {
                username = `Guest_${currentUserId.substring(5, 9)}`;
            }
            localStorage.setItem('squad_user_name', username);
        }

        socket.connect();
        socket.emit('join_room', { roomId, userId: currentUserId, username, theme: themeFromQuery });

        socket.on('joined_room', (data) => {
            setControllerId(data.controllerId);
            setControllerName(data.controllerName || '');
            setTheme(data.theme || 'Casual');
            setMembers(data.members || []);
            setSharedWishlist(data.wishlist || []);
            setSharedCart(data.cart || []);
            if (shoppingPageRef.current) {
                shoppingPageRef.current.scrollTop = data.scrollPosition;
            }
        });
        socket.on('scroll_update', ({ scrollPosition }) => {
            if (shoppingPageRef.current && myId !== controllerIdRef.current) {
                shoppingPageRef.current.scrollTop = scrollPosition;
            }
        });
        socket.on('new_control_request', ({ requestingUserId, requestingUserName }) => {
            setRequestorId(requestingUserId);
            setRequestorName(requestingUserName);
        });
        socket.on('controller_changed', ({ newControllerId, newControllerName }) => {
            setControllerId(newControllerId);
            setControllerName(newControllerName || '');
            setRequestorId(null);
            setRequestorName('');
        });
        socket.on('room_info', ({ members }) => setMembers(members || []));
        socket.on('wishlist_updated', (newWishlist) => setSharedWishlist(newWishlist));
        socket.on('cart_updated', (newCart) => setSharedCart(newCart));

        return () => { socket.disconnect(); };
    }, [router.isReady, roomId, themeFromQuery]);

    // --- YOUR EXISTING HANDLERS (UNCHANGED) ---
    const handleRequestControl = () => socket.emit('request_control');
    const handleGrantControl = (newControllerId) => socket.emit('grant_control', { newControllerId });
    const handleDenyControl = () => { setRequestorId(null); setRequestorName(''); };
    const handleScroll = (event) => socket.emit('sync_scroll', { scrollPosition: event.target.scrollTop });
    const handleSelectReaction = (reaction) => socket.emit('send_reaction', { reaction });
    const handleCreatePoll = ({ question, items }) => socket.emit('create_poll', { question, items });
    const handleAddToWishlist = (product) => socket.emit('add_to_wishlist', { product });
    const handleMoveToCart = (product) => socket.emit('move_to_cart', { product });
    const handleSubmitVote = (pollId, optionId) => socket.emit('submit_vote', { pollId, optionId });
    const handleEndPoll = (pollId) => socket.emit('end_poll', { pollId });
    const handleRequestTieBreaker = (pollId) => socket.emit('request_tie_breaker', { pollId });

    return (
        <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: 'var(--color-background)' }}>
            <div style={{ maxWidth: '900px', margin: 'auto' }}>
                <h1 className="text-3xl font-bold text-pink-600 mb-4">Shopping Session: {roomId}</h1>
                <div className="mb-4 p-4 bg-white rounded-xl shadow-md">
                    <p className="text-gray-700"><strong>Theme:</strong> {theme}</p>
                </div>
                <div className="mb-6 p-4 bg-white rounded-xl shadow-md">
                    <h2 className="font-bold text-lg text-pink-600 mb-2">Squad Shoppers:</h2>
                    <ul>
                        {members.map((name, index) => <li key={index} className="text-gray-700">{name}</li>)}
                    </ul>
                </div>
                <ControlBar isController={isController} controllerName={controllerName} onRequestControl={handleRequestControl} />
                <RequestNotification requestorId={requestorId} requestorName={requestorName} onAccept={handleGrantControl} onDeny={handleDenyControl} />
                
                <ShoppingPage
                    ref={shoppingPageRef}
                    onScroll={isController ? handleScroll : null}
                    onAddToWishlist={handleAddToWishlist}
                    products={products}
                    isLoading={isLoadingProducts}
                />
                
                <SharedPanel wishlist={sharedWishlist} cart={sharedCart} onMoveToCart={handleMoveToCart} />
                <ChatWindow 
                    socket={socket} 
                    userId={myId} 
                    wishlist={sharedWishlist} 
                    onCreatePoll={handleCreatePoll}
                    onVote={handleSubmitVote}
                    onEndPoll={handleEndPoll}
                    onTieBreakerRequest={handleRequestTieBreaker}
                />
                <LiveReactionsOverlay socket={socket} />
                <ReactionButtons onSelectReaction={handleSelectReaction} />
            </div>
        </main>
    );
}