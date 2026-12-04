import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { sponsors } from "../Sponsors/Sponsors";
import { FaGamepad } from "react-icons/fa";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keyframes } from "@emotion/react";
import HowItWorksSection from "./HowItWorksSection";
import OngoingChampionshipsSection from "./OngoingChampionshipsSection";
import PlansSection from "./PlansSection";

const controllerSrc = `${process.env.PUBLIC_URL}assets/images/controle-ps5.png`;

type ControllerRect = { left: number; top: number; width: number; height: number };

const gamesLogos = [
  {
    name: "Dota 2",
    path: "dota-2-branco.png",
    background: "fundo-dota.png",
  },
  {
    name: "Apex Legends",
    path: "apex-legends-branco.png",
    background: "fundo-Apex.png",
  },
  {
    name: "Brawl Stars",
    path: "brawl-stars-branco.png",
    background: "fundo-Brawl.png",
  },
  {
    name: "Free Fire",
    path: "free-fire-branco.png",
    background: "fundo-freefire.png",
  },
  {
    name: "Fortnite",
    path: "fortnite-branco.png",
    background: "fundo-fortnit.png",
  },
  {
    name: "EA Sports FIFA",
    path: "logo-e-sposts.png",
    background: "fundo-fifa.png",
  },
];

const sponsorSlide = keyframes`
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(var(--sponsor-offset), 0, 0); }
`;

const SponsorsCarousel = () => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [groupWidth, setGroupWidth] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstGroup = firstGroupRef.current;
    if (!viewport || !firstGroup) return;

    const measure = () => {
      setViewportWidth(viewport.clientWidth);
      setGroupWidth(firstGroup.getBoundingClientRect().width);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(firstGroup);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <Flex
      as="section"
      bg="#EAC53E"
      w="100%"
      maxW="min(100%, 100dvw)"
      minW={0}
      overflow="hidden"
      px={{ base: 3, sm: 6 }}
      py={6}
    >
      <Box
        ref={viewportRef}
        position="relative"
        w="100%"
        maxW="100%"
        minW={0}
        h={{ base: "6em", sm: "8em" }}
        overflow="hidden"
        sx={{ "@media (prefers-reduced-motion: reduce)": { height: "auto" } }}
      >
        <Flex
          position="absolute"
          top={0}
          left={0}
          w="max-content"
          minW={0}
          willChange="transform"
          animation={groupWidth > 0 ? `${sponsorSlide} ${groupWidth / 40}s linear infinite` : "none"}
          sx={{
            "--sponsor-offset": `-${groupWidth}px`,
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
              position: "relative",
              width: "100%",
              willChange: "auto",
            },
          }}
        >
          {[0, 1].map((copyIndex) => (
            <Flex
              key={copyIndex}
              ref={copyIndex === 0 ? firstGroupRef : undefined}
              aria-hidden={copyIndex === 1 ? true : undefined}
              flexShrink={0}
              align="center"
              justify={{ base: "center", sm: "center", md: "space-around" }}
              minW={viewportWidth ? `${viewportWidth}px` : undefined}
              sx={
                copyIndex === 0
                  ? {
                      "@media (prefers-reduced-motion: reduce)": {
                        width: "100%",
                        minWidth: 0,
                        flexWrap: "wrap",
                      },
                    }
                  : { "@media (prefers-reduced-motion: reduce)": { display: "none" } }
              }
            >
              {sponsors.map((sponsor) => (
                <Image
                  key={`${copyIndex}-${sponsor.imagePath}`}
                  src={`${process.env.PUBLIC_URL}${sponsor.imagePath}`}
                  alt={copyIndex === 0 ? sponsor.name : ""}
                  maxH={{ base: "3.5em", sm: "6em" }}
                  maxW={{ base: "calc(50vw - 1rem)", sm: "none" }}
                  m={{ base: 2, sm: 4 }}
                  width="auto"
                  objectFit="contain"
                  sx={{
                    "@media (prefers-reduced-motion: reduce)": {
                      maxWidth: "calc(100% - 2rem)",
                    },
                  }}
                />
              ))}
            </Flex>
          ))}
        </Flex>
      </Box>
    </Flex>
  );
};

const Home = () => {
      const navigate = useNavigate();
      const prefersReducedMotion = useReducedMotion();
      const controllerRef = useRef<HTMLImageElement>(null);
      const triggerRef = useRef<HTMLButtonElement>(null);
      const startRef = useRef<HTMLButtonElement>(null);
      const closeRef = useRef<HTMLButtonElement>(null);
      const [origin, setOrigin] = useState<ControllerRect | null>(null);
      const [viewport, setViewport] = useState({ width: 0, height: 0 });
      const [isOpen, setIsOpen] = useState(false);
      const [isOverlayMounted, setIsOverlayMounted] = useState(false);
      const [isReady, setIsReady] = useState(false);

      const closeController = useCallback(() => setIsOpen(false), []);
      const enterArena = useCallback(() => navigate("/login"), [navigate]);

      const openController = () => {
        const image = controllerRef.current;
        if (!image) return;

        const rect = image.getBoundingClientRect();
        const styles = window.getComputedStyle(image);
        const paddingLeft = parseFloat(styles.paddingLeft) || 0;
        const paddingRight = parseFloat(styles.paddingRight) || 0;
        const paddingTop = parseFloat(styles.paddingTop) || 0;
        const paddingBottom = parseFloat(styles.paddingBottom) || 0;

        setOrigin({
          left: rect.left + paddingLeft,
          top: rect.top + paddingTop,
          width: rect.width - paddingLeft - paddingRight,
          height: rect.height - paddingTop - paddingBottom,
        });
        setViewport({ width: window.innerWidth, height: window.innerHeight });
        setIsReady(Boolean(prefersReducedMotion));
        setIsOverlayMounted(true);
        setIsOpen(true);
      };

      useEffect(() => {
        if (!isOverlayMounted) return;
        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        const updateViewport = () =>
          setViewport({ width: window.innerWidth, height: window.innerHeight });
        window.addEventListener("resize", updateViewport);

        return () => {
          document.body.style.overflow = previousBodyOverflow;
          document.documentElement.style.overflow = previousHtmlOverflow;
          window.removeEventListener("resize", updateViewport);
        };
      }, [isOverlayMounted]);

      useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeController();
          } else if (event.key === "Tab") {
            event.preventDefault();
            if (!isReady || document.activeElement === startRef.current) {
              closeRef.current?.focus();
            } else {
              startRef.current?.focus();
            }
          } else if (
            event.key === "Enter" &&
            isReady &&
            document.activeElement !== closeRef.current
          ) {
            event.preventDefault();
            enterArena();
          }
        };
        window.addEventListener("keydown", handleKeyDown);
        closeRef.current?.focus();
        return () => window.removeEventListener("keydown", handleKeyDown);
      }, [isOpen, isReady, closeController, enterArena]);

      useEffect(() => {
        if (isOpen && isReady) startRef.current?.focus();
      }, [isOpen, isReady]);

      const targetSize = Math.min(viewport.width * 0.88, viewport.height * 0.54, 560);
      const target = {
        left: (viewport.width - targetSize) / 2,
        top: (viewport.height - targetSize) / 2,
        width: targetSize,
        height: targetSize,
      };

      return (
        <Flex flexDirection="column" w="100%" maxW="100%" minW={0}>
          <Box
            mt={{ base: "5.75em", lg: "94px" }}
            w="100%"
            maxW="100%"
            minW={0}
            sx={{ aspectRatio: "2170 / 725" }}
            backgroundImage={
              process.env.PUBLIC_URL + "assets/images/Banner-Arena.png"
            }
            backgroundSize="100% 100%"
            backgroundPosition="center"
            backgroundRepeat="no-repeat"
          />

          <Flex
            as="section"
            w="100%"
            maxW="100%"
            minW={0}
            align="center"
            flexDirection="column"
            bgColor="#07111D"
            p={{ base: 4, md: 6 }}
          >
            <Heading
              size={{ base: "md", sm: "lg", md: "lg", lg: "lg" }}
              color=" #FEE460"
              textAlign="center"
            >
              O que é o Real Deal Arena E-Sports?
            </Heading>

            <Box w="100%" maxW="64rem" mx="auto" minW={0}>
              <Text mt="1.5em" mb="2em" textAlign="center" color="#A8B4C1" fontSize={{ base: "sm", sm: "md" }} lineHeight="1.7">
                O Real Deal Arena E-Sports é a iniciativa do Avaí Futebol Clube
                no universo dos esportes eletrônicos. 
                O projeto nasceu com o objetivo de montar uma equipe 
                de alto nível, capaz de representar com excelência 
                os valores e a tradição do clube também no cenário dos games. 
                A proposta é expandir a presença do Leão da Ilha 
                para além dos gramados, levando garra, competitividade
                e paixão para o mundo digital.
              </Text>
            </Box>

            <Button
              as={RouterLink}
              to="/sobre"
              _hover={{ textDecoration: "none" }}
              width={{ base: "100%", sm: "100%", md: "unset" }}
            >
              Ver mais
            </Button>
          </Flex>

          <Box
            as="section"
            w="100%"
            maxW="100%"
            minW={0}
            overflowX="hidden"
            bg="#07111D"
            px={{ base: 4, md: 6 }}
            py={{ base: 6, md: 8 }}
          >
            <SimpleGrid
              columns={{ base: 2, md: 3, lg: 6 }}
              spacing={{ base: 3, md: 4 }}
              w="100%"
              maxW="80rem"
              mx="auto"
              minW={0}
            >
              {gamesLogos.map((gameLogo) => (
                <Flex
                  key={gameLogo.name}
                  align="center"
                  justify="center"
                  w="100%"
                  minW={0}
                  sx={{ aspectRatio: "1.45 / 1" }}
                  bg="#07111D"
                  backgroundImage={`url(${process.env.PUBLIC_URL}assets/images/${gameLogo.background})`}
                  backgroundSize="cover"
                  backgroundPosition="center"
                  backgroundRepeat="no-repeat"
                  border="1px solid rgba(234, 197, 62, 0.24)"
                  borderRadius="lg"
                  transition="border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease"
                  _hover={{
                    borderColor: "#EAC53E",
                    boxShadow: "0 6px 20px rgba(234, 197, 62, 0.16)",
                    transform: "translateY(-3px)",
                  }}
                >
                  <Image
                    src={`${process.env.PUBLIC_URL}assets/images/${gameLogo.path}`}
                    alt={gameLogo.name}
                    w="72%"
                    h="68%"
                    objectFit="contain"
                  />
                </Flex>
              ))}
            </SimpleGrid>
          </Box>

          <Flex
            w="100%"
            maxW="100%"
            minW={0}
            overflow="hidden"
            backgroundImage={
              process.env.PUBLIC_URL + "assets/images/store-background.png"
            }
            backgroundSize="cover"
            backgroundPosition={{ base: "center", md: "65%" }}
            p={{ base: 4, md: 6 }}
          >
            <Flex
              as="section"
              w="100%"
              maxW="80rem"
              minW={0}
              mx="auto"
              bg="transparent"
              alignItems="center"
              justifyContent="center"
              flexDirection={{ base: "column", md: "row" }}
              gap={{ base: 5, md: 8 }}
            >
              <Image
                ref={controllerRef}
                src={controllerSrc}
                w={{ base: "min(13em, 70vw)", md: "13em" }}
                h="auto"
                maxH="13em"
                maxW="100%"
                objectFit="contain"
                opacity={isOverlayMounted ? 0 : 1}
                flexShrink={0}
              />
              <Flex
                flex="1"
                w="100%"
                maxW={{ base: "100%", md: "48rem" }}
                minW={0}
                flexDirection="column"
                alignItems={{ base: "center", md: "flex-start" }}
                textAlign={{ base: "center", md: "left" }}
              >
                <Heading size={{ base: "md", sm: "lg", md: "xl" }} color="neutral.white" w="100%" maxW="100%">
                  Seu jogo. Sua equipe. <Box color=" #EAC53E"><strong>Sua história.</strong> </Box>
                </Heading>
                <Text color="grey.100" margin="0.5em 0 1.5em 0" w="100%" maxW="60ch" lineHeight="1.6">
                 Crie seu perfil, monte seu time e dispute torneios e duelos X1. Mostre seu talento na Real Deal Arena E-Sports.
                </Text>
                <Button
                  ref={triggerRef}
                  onClick={openController}
                  _hover={{ textDecoration: "none" }}
                  width={{ base: "100%", sm: "auto" }}
                >
                  Quer jogar? Clique aqui!
                </Button>
              </Flex>
            </Flex>
          </Flex>

          {typeof document !== "undefined" &&
            createPortal(
              <AnimatePresence
                onExitComplete={() => {
                  setIsOverlayMounted(false);
                  triggerRef.current?.focus();
                }}
              >
                {isOpen && origin && (
                  <motion.div
                    key="arena-start"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="arena-start-instruction"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.999 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
                    onClick={closeController}
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 2000,
                      touchAction: "none",
                      perspective: "1000px",
                    }}
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(7, 17, 29, 0.82)",
                        backdropFilter: "blur(12px)",
                        pointerEvents: "none",
                      }}
                    />
                    <button
                      ref={closeRef}
                      type="button"
                      aria-label="Fechar interação"
                      onClick={closeController}
                      style={{
                        position: "absolute",
                        top: 20,
                        right: 20,
                        width: 44,
                        height: 44,
                        border: "1px solid rgba(255,255,255,0.3)",
                        borderRadius: "50%",
                        background: "rgba(7,17,29,0.6)",
                        color: "white",
                        fontSize: 26,
                        lineHeight: "40px",
                        cursor: "pointer",
                        zIndex: 3,
                      }}
                    >
                      ×
                    </button>

                    <motion.div
                      initial={{ ...origin, rotateZ: 0, rotateY: 0, scale: 1 }}
                      animate={{
                        ...target,
                        rotateZ: prefersReducedMotion ? 0 : [0, -7, 3, 0],
                        rotateY: prefersReducedMotion ? 0 : [0, 16, -5, 0],
                        scale: prefersReducedMotion ? 1 : [1, 1.06, 1.02, 1],
                      }}
                      exit={{
                        ...origin,
                        rotateZ: 0,
                        rotateY: 0,
                        scale: 1,
                        transition: {
                          duration: prefersReducedMotion ? 0 : 0.8,
                          ease: "easeInOut",
                        },
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 1.1,
                        ease: "easeOut",
                      }}
                      onAnimationComplete={() => setIsReady(true)}
                      onClick={(event) => event.stopPropagation()}
                      style={{
                        position: "absolute",
                        transformStyle: "preserve-3d",
                        zIndex: 2,
                      }}
                    >
                      <div
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          inset: "12%",
                          background:
                            "radial-gradient(circle, rgba(234,197,62,0.38), transparent 68%)",
                          filter: "blur(26px)",
                          pointerEvents: "none",
                        }}
                      />
                      <img
                        src={controllerSrc}
                        alt="Controle de PS5 flutuando"
                        draggable={false}
                        style={{
                          position: "relative",
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          filter: "drop-shadow(0 30px 35px rgba(0,0,0,0.5))",
                          pointerEvents: "none",
                        }}
                      />
                      <button
                        ref={startRef}
                        type="button"
                        aria-label="Pressionar START/OPTIONS para entrar na Arena"
                        onClick={enterArena}
                        disabled={!isReady}
                        style={{
                          position: "absolute",
                          left: "calc(74.4% - 23px)",
                          top: "calc(25.8% - 23px)",
                          width: 46,
                          height: 46,
                          padding: 0,
                          border: 0,
                          borderRadius: "50%",
                          background: "transparent",
                          cursor: isReady ? "pointer" : "default",
                          opacity: isReady ? 1 : 0,
                          zIndex: 3,
                          transition: "opacity 200ms ease",
                        }}
                      >
                        <motion.span
                          aria-hidden="true"
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { scale: [1, 1.35, 1], opacity: [0.9, 0.25, 0.9] }
                          }
                          transition={{ duration: 1.6, repeat: Infinity }}
                          style={{
                            position: "absolute",
                            inset: 5,
                            border: "2px solid #EAC53E",
                            borderRadius: "50%",
                            boxShadow: "0 0 15px #EAC53E",
                            pointerEvents: "none",
                          }}
                        />
                      </button>
                    </motion.div>

                    <motion.p
                      id="arena-start-instruction"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: isReady ? 1 : 0, y: isReady ? 0 : 12 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                      style={{
                        position: "absolute",
                        top: target.top + target.height + 4,
                        left: 16,
                        right: 16,
                        margin: 0,
                        color: "#EAC53E",
                        fontFamily: "monospace",
                        fontSize: "clamp(12px, 2.2vw, 19px)",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        lineHeight: 1.5,
                        textAlign: "center",
                        textShadow: "0 0 18px rgba(234,197,62,0.55)",
                        pointerEvents: "none",
                      }}
                    >
                      PRESSIONE START PARA ENTRAR NA ARENA
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body
            )}


          <SponsorsCarousel />
          <HowItWorksSection />
          <OngoingChampionshipsSection />
          <PlansSection />
        </Flex>
      );
    };

export default Home;

