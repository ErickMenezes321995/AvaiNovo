import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Link,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";

export const sponsors = [
  {
    name: "Avai",
    imagePath: "assets/images/sponsors/logo-avai-256.png",
  },
  {
    name: "volt",
    imagePath: "assets/images/sponsors/logo_volt.png",
    url: "https://www.voltsport.com.br/",
  },
  {
    name: "Woai",
    imagePath: "assets/images/sponsors/WOA.png",
    url: "https://www.woa.com.br/",
  },
  {
    name: "Player Games",
    imagePath: "assets/images/sponsors/logomedico.png",
    url: "https://www.help-sc.com.br/",
  },
];

const featuredSponsor = sponsors.find((sponsor) => sponsor.name === "Avai");
const otherSponsors = sponsors.filter((sponsor) => sponsor.name !== "Avai");

const Sponsors = () => {
  return (
    <Box
      as="main"
      w="100%"
      maxW="100%"
      minW={0}
      minH={{ base: "calc(100vh - 5.75em)", lg: "calc(100vh - 94px)" }}
      bgImage="radial-gradient(ellipse at 12% 0%, rgba(8, 120, 194, 0.16), transparent 34%), radial-gradient(ellipse at 90% 20%, rgba(234, 197, 62, 0.08), transparent 28%), linear-gradient(145deg, #07111D 0%, #08182B 55%, #060D18 100%)"
      color="#A8B4C1"
      px={{ base: 4, sm: 6, lg: 10 }}
      py={{ base: 10, md: 16, lg: 20 }}
    >
      <Flex
        direction="column"
        w="100%"
        maxW="72rem"
        minW={0}
        mx="auto"
        gap={{ base: 7, md: 10 }}
      >
        <Flex direction="column" align="center" textAlign="center" gap={3}>
          <Text
            color="#EAC53E"
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.2em"
            textTransform="uppercase"
          >
            Avaí Futebol Clube · E-Sports
          </Text>
          <Heading
            as="h1"
            fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
            lineHeight="1.1"
            color="#FEE460"
          >
            Parceiros e apoiadores
          </Heading>
          <Box w="3.5rem" h="3px" bg="#EAC53E" borderRadius="full" />
        </Flex>

        {featuredSponsor && (
          <Flex
            as="article"
            position="relative"
            direction={{ base: "column-reverse", md: "row" }}
            align="center"
            justify="space-between"
            gap={{ base: 6, md: 10 }}
            w="100%"
            minW={0}
            overflow="hidden"
            p={{ base: 6, sm: 8, md: 10, lg: 12 }}
            bg="radial-gradient(ellipse at 78% 50%, rgba(234, 197, 62, 0.16), transparent 34%), linear-gradient(135deg, rgba(13, 32, 51, 0.98), rgba(8, 22, 38, 0.98))"
            border="1px solid rgba(234, 197, 62, 0.34)"
            borderRadius="3xl"
            boxShadow="0 24px 64px rgba(0, 0, 0, 0.28)"
          >
            <Flex
              direction="column"
              align={{ base: "center", md: "flex-start" }}
              textAlign={{ base: "center", md: "left" }}
              w="100%"
              maxW="42rem"
              minW={0}
              zIndex={1}
            >
              <Text
                color="#EAC53E"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.2em"
                textTransform="uppercase"
              >
                Uma dedicatória ao Avaí Sport
              </Text>
              <Heading
                as="h2"
                fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
                lineHeight="1.15"
                color="#FEE460"
                mt={3}
              >
                Paixão que inspira. Tradição que nos guia.
              </Heading>
              <Text
                mt={{ base: 4, md: 5 }}
                color="#C5D0DC"
                fontSize={{ base: "sm", sm: "md", md: "lg" }}
                lineHeight="1.8"
                maxW="56ch"
              >
                Esta homenagem é para o Avaí Sport, cuja história, paixão e
                tradição inspiram a Real Deal Arena E-Sports. Que o espírito do Leão da
                Ilha siga presente em cada partida, equipe e conquista.
              </Text>
            </Flex>

            <Flex
              align="center"
              justify="center"
              flexShrink={0}
              w={{ base: "100%", md: "30%" }}
              minW={0}
              zIndex={1}
            >
              <Image
                src={`${process.env.PUBLIC_URL}${featuredSponsor.imagePath}`}
                alt="Escudo do Avaí Futebol Clube"
                w={{ base: "9rem", sm: "11rem", md: "15rem", lg: "17rem" }}
                h="auto"
                maxW="100%"
                objectFit="contain"
                filter="drop-shadow(0 16px 28px rgba(0, 0, 0, 0.32))"
              />
            </Flex>
          </Flex>
        )}

        <Flex direction="column" gap={{ base: 4, md: 5 }}>
          <Text
            color="#EAC53E"
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.18em"
            textTransform="uppercase"
          >
            Outros parceiros
          </Text>
          <SimpleGrid
            columns={{ base: 1, sm: 2, lg: 3 }}
            spacing={{ base: 4, md: 6 }}
            w="100%"
            minW={0}
          >
            {otherSponsors.map((sponsor) => (
              <Flex
                key={sponsor.name}
                direction="column"
                align="center"
                justify="space-between"
                minW={0}
                minH={{ base: "15rem", md: "17rem" }}
                p={{ base: 5, md: 6 }}
                bg="linear-gradient(145deg, rgba(13, 32, 51, 0.96), rgba(8, 22, 38, 0.96))"
                border="1px solid rgba(234, 197, 62, 0.22)"
                borderRadius="2xl"
                boxShadow="0 14px 36px rgba(0, 0, 0, 0.2)"
                transition="border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease"
                _hover={{
                  borderColor: "#EAC53E",
                  boxShadow: "0 18px 40px rgba(0, 0, 0, 0.28)",
                  transform: "translateY(-3px)",
                }}
              >
                <Flex
                  align="center"
                  justify="center"
                  w="100%"
                  h={{ base: "8rem", md: "9rem" }}
                  minW={0}
                  mb={5}
                >
                  <Image
                    maxW="90%"
                    maxH={{ base: "5rem", md: "6rem" }}
                    src={`${process.env.PUBLIC_URL}${sponsor.imagePath}`}
                    alt={`Patrocinador: ${sponsor.name}`}
                    objectFit="contain"
                  />
                </Flex>

                <Button
                  as={Link}
                  href={sponsor.url}
                  isExternal
                  w="100%"
                  size="sm"
                  bg="#EAC53E"
                  color="#07111D"
                  transition="background-color 180ms ease, transform 180ms ease"
                  _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
                  _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
                >
                  Visitar o site
                </Button>
              </Flex>
            ))}
          </SimpleGrid>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Sponsors;
