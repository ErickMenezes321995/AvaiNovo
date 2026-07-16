import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Link,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { sponsors } from "../Sponsors/Sponsors";
import { FaGamepad } from "react-icons/fa";

const gamesLogos = [
  {
    path: "dota-logo.png",
  },
  {
    path: "apex-logo.png",
  },
  {
    path: "brawl-star-logo.png",
  },
  {
    path: "free-fire-logo.png",
  },

];

const Home = () => {
      return (
        <Flex flexDirection="column">
          <Box
            h={["40vh", "60vh", "70vh"]}
            backgroundImage={
              process.env.PUBLIC_URL + "assets/images/banneravai.jpg"
            }
            backgroundSize="cover"
            backgroundPosition="center"
          />

          <Flex as="section" align="center" flexDirection="column" p={{ base: 4, md: 6 }}>
            <Heading
              size={{ base: "md", sm: "lg", md: "lg", lg: "lg" }}
              color="neutral.black"
              textAlign="center"
            >
              O que é o Avaí E-Sports?
            </Heading>

            <Box width={{ base: "100%", sm: "100%", md: "80%" }}>
              <Text mt="1.5em" mb="2em" textAlign="center" color="grey.700" fontSize={{ base: "sm", sm: "md" }}>
                O Avaí E-Sports é a iniciativa do Avaí Futebol Clube 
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

          <Flex position="relative" h="15vh">
            <Image
              src={`${process.env.PUBLIC_URL}assets/images/games-background.png`}
              height="auto"
              width="100%"
              objectFit="cover"
            />
            <Flex
              as={Box}
              position="absolute"
              left="50%"
              top="50%"
              transform="translate(-50%, -50%)"
              flexDirection="row"
              flexWrap="wrap"
              w={{ base: "90%", sm: "70%", md: "45%" }}
              justify="center"
              gap={3}
            >
              {gamesLogos.map((gameLogo) => (
                <Image
                  key={gameLogo.path}
                  src={`${process.env.PUBLIC_URL}assets/images/${gameLogo.path}`}
                  boxSize={{ base: "2em", sm: "2.5em", md: "2.5em" }}
                />
              ))}
            </Flex>
          </Flex>

          <Flex
            backgroundImage={
              process.env.PUBLIC_URL + "assets/images/store-background.png"
            }
            backgroundSize="cover"
            backgroundPosition="65%"
            p={{ base: 4, md: 6 }}
          >
            <Flex
              as="section"
              bg="transparent"
              alignItems="center"
              justifyContent="center"
              flexDirection={{ base: "column", sm: "row" }}
            >
              <Image
                src={`${process.env.PUBLIC_URL}assets/images/camisa-avai.png`}
                height="100%"
                maxH="13em"
                objectFit="contain"
                padding={{
                  base: "0 0 1em 0",
                  sm: "0 2em 0 1em",
                  md: "0 3em 0 3em",
                  lg: "0 5em 0 0",
                }}
              />
              <Flex flexDirection="column" alignItems={{ base: "center", sm: "flex-start" }} textAlign={{ base: "center", sm: "left" }}>
                <Heading size={{ base: "md", sm: "lg", md: "xl" }} color="neutral.white">
                  O manto do E-Sports foi escolhido
                </Heading>
                <Text color="grey.100" margin="0.5em 0 1.5em 0">
                  Essa e outras novidades no lojaleaodailha.com
                </Text>
                <Button
                  as={Link}
                  href="https://www.lojaleaodailha.com.br/"
                  isExternal
                  _hover={{ textDecoration: "none" }}
                  width={{ base: "100%", sm: "auto" }}
                >
                  Visitar loja
                </Button>
              </Flex>
            </Flex>
          </Flex>
          
   

<Flex
  position="relative"
  minH="40vh"
  align="center"
  justify="center"
  bgGradient="linear(135deg, #0a2463 0%, #1e3c72 25%, #2a5298 50%, #1e3c72 75%, #0a2463 100%)"
  overflow="hidden"
  py={{ base: 12, md: 16 }}
  px={{ base: 4, md: 8 }}
  // sx={{
  //   backgroundImage: `radial-gradient(circle at 75% 30%, rgba(255, 255, 255, 0.1) 0%, transparent 25%),
  //                     radial-gradient(circle at 25% 70%, rgba(255, 215, 0, 0.08) 0%, transparent 25%)`,
  // }}
>
  {/* Efeito de partículas/neon */}
  <Box
    position="absolute"
    top="0"
    left="0"
    w="100%"
    h="100%"
    sx={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='50' cy='50' r='1' fill='%23FFFFFF' opacity='0.07'/%3E%3C/svg%3E")`,
      backgroundSize: '100px 100px',
    }}
  />
  
  {/* Linhas de circuito */}
  <Box
    position="absolute"
    top="0"
    left="0"
    w="100%"
    h="100%"
    opacity="0.06"
    sx={{
      backgroundImage: `radial-gradient(circle, transparent 20%, #0a2463 20%, #0a2463 80%, transparent 80%, transparent),
                        radial-gradient(circle, transparent 20%, #0a2463 20%, #0a2463 80%, transparent 80%, transparent) 50px 50px`,
      backgroundSize: '100px 100px',
      backgroundPosition: '0 0, 50px 50px',
    }}
  />

  {/* Ícone de controle estilizado com efeito neon */}
  <Box
    position="absolute"
    right={{ base: "-1em", md: "2em" }}
    bottom={{ base: "-1em", md: "1em" }}
    fontSize={{ base: "80px", md: "140px" }}
    opacity="0.08"
    color="white"
    zIndex={1}
    sx={{
      filter: "drop-shadow(0 0 8px rgba(0, 212, 255, 0.4))"
    }}
  >
    <FaGamepad />
  </Box>

  {/* Efeito de brilho adicional */}
  <Box
    position="absolute"
    top="50%"
    left="10%"
    w="200px"
    h="200px"
    borderRadius="full"
    bg="rgba(0, 212, 255, 0.1)"
    filter="blur(60px)"
    transform="translate(-50%, -50%)"
    zIndex={0}
  />

  <Flex
    direction="column"
    align="center"
    justify="center"
    textAlign="center"
    zIndex={3}
    maxW="800px"
    position="relative"
  >
    {/* Badge premium */}
    <Box
      bg="linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)"
      color="blue.900"
      px={4}
      py={1}
      borderRadius="full"
      fontSize="xs"
      fontWeight="black"
      letterSpacing="wider"
      textTransform="uppercase"
      mb={6}
      boxShadow="0 4px 12px rgba(255, 215, 0, 0.3)"
      sx={{
        fontFamily: "'Orbitron', sans-serif",
      }}
    >
      Elite Gaming
    </Box>

    <Text
      fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
      fontWeight="bold"
      color="white"
      mb={4}
      fontFamily="'Orbitron', sans-serif"
      letterSpacing="tighter"
      textTransform="uppercase"
      textShadow="0 0 15px rgba(0, 212, 255, 0.5), 0 0 25px rgba(0, 212, 255, 0.3)"
      lineHeight="1.1"
    >
      Conheça Nossa{" "}
      <Box as="span" 
        bgGradient="linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)"
        bgClip="text"
        sx={{
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        Equipe de Elite
      </Box>
    </Text>

    <Text
      fontSize={{ base: "md", sm: "lg", md: "xl" }}
      color="whiteAlpha.900"
      mb={8}
      maxW="600px"
      fontWeight="medium"
      lineHeight="1.6"
      sx={{
        textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)"
      }}
    >
      Descubra os times e atletas de alto desempenho que representam nossa 
      excelência e domínio no cenário competitivo global.
    </Text>

    <Button
      size="lg"
      px={10}
      py={6}
      fontSize="md"
      fontWeight="extrabold"
      color="blue.900"
      bgGradient="linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)"
      _hover={{
        bgGradient: "linear-gradient(135deg, #ffed4e 0%, #ffd700 100%)",
        boxShadow: "0 0 25px rgba(255, 215, 0, 0.6), 0 5px 15px rgba(0, 0, 0, 0.2)",
        transform: "translateY(-3px) scale(1.02)",
      }}
      _active={{
        transform: "translateY(0px) scale(0.98)",
      }}
      borderRadius="xl"
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      onClick={() => (window.location.href = "/home2")}
      position="relative"
      overflow="hidden"
      sx={{
        fontFamily: "'Orbitron', sans-serif",
        letterSpacing: "wide",
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
          transform: 'rotate(45deg)',
          transition: 'all 0.5s ease',
          opacity: 0,
        },
        '&:hover::before': {
          animation: 'shine 1.5s infinite',
          opacity: 1,
        },
        '@keyframes shine': {
          '0%': {
            left: '-50%',
          },
          '100%': {
            left: '150%',
          },
        }
      }}
    >
      VER TIMES & JOGADORES
      <Box as="span" ml={2} fontSize="lg">→</Box>
    </Button>

    {/* Elementos decorativos laterais */}
    <Box
      position="absolute"
      left={{ base: "-20px", md: "-40px" }}
      top="50%"
      transform="translateY(-50%)"
      w="40px"
      h="2px"
      bg="linear-gradient(90deg, transparent, #ffd700, transparent)"
      opacity="0.7"
    />
    <Box
      position="absolute"
      right={{ base: "-20px", md: "-40px" }}
      top="50%"
      transform="translateY(-50%)"
      w="40px"
      h="2px"
      bg="linear-gradient(90deg, transparent, #ffd700, transparent)"
      opacity="0.7"
    />
  </Flex>
</Flex>



          <Flex
            as="section"
            bg="neutral.white"
            flexWrap="wrap"
            justify={{ base: "center", sm: "center", md: "space-evenly" }}
            px={{ base: 4, sm: 6 }}
            py={6}
          >
            {sponsors.map((sponsor) => (
              <Image
                key={sponsor.imagePath}
                src={`${process.env.PUBLIC_URL}${sponsor.imagePath}`}
                maxH="6em"
                m={4}
                width="auto"
                objectFit="contain"
              />
            ))}
          </Flex>
        </Flex>
      );
    };

export default Home;

