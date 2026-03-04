import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, AlertCircle } from 'lucide-react';

const GoogleReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [placeInfo, setPlaceInfo] = useState(null);
  const mapRef = useRef(null);
  const scriptLoaded = useRef(false);
  
  const GOOGLE_API_KEY = 'AIzaSyDDBun3NLcZ0Ak9Uz_Dm4IM_dP6eGz-qN0';
  const PLACE_ID = 'ChIJ5bMvkQ8xQg0R2f95QCXHxW0';

  useEffect(() => {
    console.log('🔍 Iniciando carga de reseñas de Google...');
    loadGoogleMapsScript();
  }, []);

  const loadGoogleMapsScript = () => {
    // Verificar si el script ya está cargado
    if (window.google?.maps?.places && !scriptLoaded.current) {
      console.log('✅ Google Maps ya estaba cargado');
      scriptLoaded.current = true;
      initPlacesService();
      return;
    }

    // Verificar si el script ya existe en el DOM
    const existingScript = document.querySelector(`script[src*="maps.googleapis.com"]`);
    if (existingScript) {
      console.log('⏳ Esperando a que Google Maps termine de cargar...');
      existingScript.addEventListener('load', () => {
        scriptLoaded.current = true;
        initPlacesService();
      });
      return;
    }

    // Cargar el script
    console.log('📥 Cargando script de Google Maps...');
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places&callback=initGooglePlaces`;
    script.async = true;
    script.defer = true;
    
    window.initGooglePlaces = () => {
      console.log('✅ Google Maps cargado correctamente');
      scriptLoaded.current = true;
      initPlacesService();
    };

    script.onerror = (e) => {
      console.error('❌ Error al cargar Google Maps:', e);
      setError('Error al cargar la API de Google Maps. Verifica la API Key.');
      setLoading(false);
    };

    document.head.appendChild(script);
  };

  const initPlacesService = () => {
    if (!window.google?.maps?.places) {
      console.error('❌ Google Maps Places no está disponible');
      setError('Google Maps Places no está disponible');
      setLoading(false);
      return;
    }

    try {
      console.log('🔧 Inicializando PlacesService...');
      console.log('📍 Place ID:', PLACE_ID);

      // Crear un mapa oculto necesario para PlacesService
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 0, lng: 0 },
        zoom: 15
      });

      const service = new window.google.maps.places.PlacesService(map);
      
      const request = {
        placeId: PLACE_ID,
        fields: ['name', 'rating', 'reviews', 'user_ratings_total', 'formatted_address']
      };

      console.log('📡 Haciendo petición a Google Places API...');
      
      service.getDetails(request, (place, status) => {
        console.log('📊 Status de la respuesta:', status);
        console.log('🏢 Datos del lugar:', place);

        if (status === window.google.maps.places.PlacesServiceStatus.OK) {
          if (place.reviews && place.reviews.length > 0) {
            console.log('✅ Reseñas encontradas:', place.reviews.length);
            
            setPlaceInfo({
              name: place.name,
              rating: place.rating,
              totalRatings: place.user_ratings_total,
              address: place.formatted_address
            });

            // Ordenar y limitar reseñas
            const sortedReviews = place.reviews
              .sort((a, b) => {
                // Primero por rating, luego por fecha
                if (b.rating !== a.rating) return b.rating - a.rating;
                return b.time - a.time;
              })
              .slice(0, 6);
            
            setReviews(sortedReviews);
            setLoading(false);
          } else {
            console.warn('⚠️ No se encontraron reseñas para este lugar');
            setError('No hay reseñas disponibles para mostrar');
            setLoading(false);
          }
        } else {
          console.error('❌ Error en la petición:', status);
          let errorMessage = 'Error al cargar las reseñas: ';
          
          switch(status) {
            case 'INVALID_REQUEST':
              errorMessage += 'Solicitud inválida. Verifica el Place ID.';
              break;
            case 'OVER_QUERY_LIMIT':
              errorMessage += 'Límite de consultas excedido.';
              break;
            case 'REQUEST_DENIED':
              errorMessage += 'Solicitud denegada. Verifica la API Key y sus restricciones.';
              break;
            case 'UNKNOWN_ERROR':
              errorMessage += 'Error desconocido. Intenta de nuevo.';
              break;
            case 'NOT_FOUND':
              errorMessage += 'Lugar no encontrado. Verifica el Place ID.';
              break;
            default:
              errorMessage += status;
          }
          
          setError(errorMessage);
          setLoading(false);
        }
      });
    } catch (err) {
      console.error('❌ Error al inicializar el servicio:', err);
      setError('Error al inicializar el servicio de lugares: ' + err.message);
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={index < rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
      />
    ));
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long'
    });
  };

  if (loading) {
    return (
      <section className="relative py-24 md:py-32 bg-transparent">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
            <p className="text-slate-300 mt-4">Cargando reseñas de Google...</p>
            <p className="text-slate-500 text-sm mt-2">Conectando con Google Places API</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="relative py-24 md:py-32 bg-transparent">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="p-6 rounded-2xl bg-red-900/10 border border-red-500/20">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-red-400 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="text-white font-semibold mb-2">Error al cargar reseñas</h3>
                <p className="text-slate-300 text-sm mb-3">{error}</p>
                <details className="text-slate-400 text-xs">
                  <summary className="cursor-pointer hover:text-slate-300">Información de depuración</summary>
                  <div className="mt-2 space-y-1 font-mono">
                    <p>API Key: {GOOGLE_API_KEY.substring(0, 20)}...</p>
                    <p>Place ID: {PLACE_ID}</p>
                    <p>Google Maps cargado: {window.google ? '✅' : '❌'}</p>
                    <p>Places disponible: {window.google?.maps?.places ? '✅' : '❌'}</p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="relative py-24 md:py-32 bg-transparent overflow-hidden" data-testid="google-reviews-section">
      <div ref={mapRef} style={{ display: 'none', width: '1px', height: '1px' }} />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <Quote size={16} className="text-violet-400" />
            <span className="text-sm text-violet-300">Testimonios Verificados</span>
          </div>
          
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6 text-white">
            Lo que dicen{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Nuestros Clientes
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto">
            Reseñas reales de empresas que confiaron en nosotros para impulsar su crecimiento digital
          </p>
          
          {placeInfo && (
            <div className="flex items-center justify-center space-x-4 mt-6">
              <div className="flex items-center space-x-1">
                {renderStars(Math.round(placeInfo.rating))}
              </div>
              <span className="text-slate-300 font-semibold">{placeInfo.rating}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">{placeInfo.totalRatings} reseñas</span>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative p-6 rounded-2xl bg-transparent border border-white/5 hover:border-violet-500/30 transition-all duration-500 backdrop-blur-sm"
              style={{ 
                background: 'transparent',
                boxShadow: 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src={review.profile_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.author_name)}&background=7C3AED&color=fff`}
                    alt={review.author_name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/20"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(review.author_name)}&background=7C3AED&color=fff`;
                    }}
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-white text-base">
                      {review.author_name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {formatDate(review.time)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1 mb-4">
                  {renderStars(review.rating)}
                </div>

                <p className="text-slate-300 leading-relaxed text-sm line-clamp-5">
                  {review.text}
                </p>

                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Verificado en Google</span>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="text-center mt-12"
        >
          <a
            href={`https://search.google.com/local/writereview?placeid=${PLACE_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-slate-800/50 hover:bg-slate-800 text-white border border-white/10 hover:border-violet-500/50 transition-all duration-300"
          >
            <span>Ver todas las reseñas en Google</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default GoogleReviews;

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={index < rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
      />
    ));
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long'
    });
  };

  if (loading) {
    return (
      <section className="relative py-24 md:py-32 bg-transparent">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
            <p className="text-slate-300 mt-4">Cargando reseñas...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return null; // No mostrar nada si hay error
  }

  return (
    <section className="relative py-24 md:py-32 bg-transparent overflow-hidden" data-testid="google-reviews-section">
      {/* Div oculto necesario para PlacesService */}
      <div ref={mapRef} style={{ display: 'none' }} />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-violet-950/50 border border-violet-500/20 mb-6">
            <Quote size={16} className="text-violet-400" />
            <span className="text-sm text-violet-300">Testimonios Verificados</span>
          </div>
          
          <h2 className="font-outfit font-bold text-4xl md:text-5xl tracking-tight mb-6 text-white">
            Lo que dicen{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">
              Nuestros Clientes
            </span>
          </h2>
          <p className="text-lg md:text-xl leading-relaxed text-slate-300 max-w-3xl mx-auto">
            Reseñas reales de empresas que confiaron en nosotros para impulsar su crecimiento digital
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative p-6 rounded-2xl bg-transparent border border-white/5 hover:border-violet-500/30 transition-all duration-500 backdrop-blur-sm"
              style={{ 
                background: 'transparent',
                boxShadow: 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                {/* Header con foto y nombre */}
                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src={review.profile_photo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(review.author_name)}
                    alt={review.author_name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/20"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-white text-base">
                      {review.author_name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {formatDate(review.time)}
                    </p>
                  </div>
                </div>

                {/* Estrellas */}
                <div className="flex items-center space-x-1 mb-4">
                  {renderStars(review.rating)}
                </div>

                {/* Texto de la reseña */}
                <p className="text-slate-300 leading-relaxed text-sm line-clamp-5">
                  {review.text}
                </p>

                {/* Badge de Google */}
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Verificado en Google</span>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA al final */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="text-center mt-12"
        >
          <a
            href={`https://search.google.com/local/writereview?placeid=${PLACE_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-slate-800/50 hover:bg-slate-800 text-white border border-white/10 hover:border-violet-500/50 transition-all duration-300"
          >
            <span>Ver todas las reseñas en Google</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default GoogleReviews;
