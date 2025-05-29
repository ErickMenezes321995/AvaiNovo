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

