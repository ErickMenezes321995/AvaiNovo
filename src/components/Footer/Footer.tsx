import { Box, Flex, Image, Link, Text } from "@chakra-ui/react";
import SocialMedia from "../SocialMedia/SocialMedia";

const ArenaLogo = require("../../assets/Logo-sem-fundo.png");

const Footer = () => {
  return (
    <Box
      as="footer"
      position="relative"
      bg="#07111D"
      color="neutral.white"
      borderTop="1px solid rgba(255, 255, 255, 0.10)"
      px={{ base: "1.25em", md: "2em", lg: "4.5em", "2xl": "7.5em" }}
      py={{ base: "2.25em", lg: "3em" }}
    >
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        h="2px"
        opacity={0.65}
        bgGradient="linear(to-r, transparent, #EAC53E, transparent)"
      />

      <Flex
        align="center"
        justify="space-between"
        direction={{ base: "column", md: "row" }}
        gap={{ base: 7, md: 4 }}
      >
        <Image
          src={ArenaLogo}
          alt="Arena E-Sports"
          h={{ base: "3.5em", lg: "4em" }}
          objectFit="contain"
          filter="drop-shadow(0 3px 10px rgba(0, 0, 0, 0.18))"
        />

        <Box
          sx={{
            "& a": {
              borderRadius: "9999px",
              transition: "background-color 180ms ease, color 180ms ease, transform 180ms ease",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                color: "#EAC53E",
                transform: "translateY(-1px)",
              },
              "&:focus-visible": {
                outline: "2px solid #EAC53E",
                outlineOffset: "2px",
              },
            },
          }}
        >
          <SocialMedia iconColor="white" isFooter />
        </Box>
      </Flex>

      <Flex
        align="center"
        justify="space-between"
        direction={{ base: "column", md: "row" }}
        gap={2}
        mt={{ base: 8, md: 9 }}
        pt={5}
        borderTop="1px solid rgba(255, 255, 255, 0.10)"
        textAlign={{ base: "center", md: "left" }}
      >
        <Text fontSize="xs" color="whiteAlpha.700">
          Copyright © {new Date().getFullYear()} {" "}
          <Link
            href="https://avai.com.br/categoria/e-sports/"
            isExternal
            color="#EAC53E"
            _hover={{ color: "yellow.300", textDecoration: "none" }}
            _focusVisible={{ outline: "2px solid #EAC53E", outlineOffset: "2px" }}
          >
            www.avai.com.br
          </Link>
        </Text>
        <Text fontSize="xs" color="whiteAlpha.600">
          Todos os direitos reservados
        </Text>
      </Flex>
    </Box>
  );
};

export default Footer;
