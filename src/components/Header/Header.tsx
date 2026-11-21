import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerOverlay,
  Flex,
  Grid,
  GridItem,
  Heading,
  IconButton,
  Image,
  useDisclosure,
} from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { HiMenu } from "react-icons/hi";
import { NavLink, useLocation } from "react-router-dom";
import { theme } from "../../utils/theme";
import SocialMedia from "../SocialMedia/SocialMedia";
import StoreButton from "./StoreButton";

const CoritibaLogoNotWhite = require("../../assets/Logo-sem-fundo.png");

const navLinks = [
  { name: "Portal", path: "/" },
  { name: "Sobre", path: "/sobre" },
  { name: "Notícias", path: "/noticias" },
  { name: "Parceiros", path: "/patrocinadores-parceiros" },
  { name: "O que é E-Sports?", path: "/e-sports" },
  { name: "Fale conosco", path: "/contato" },
];

const landingPaths = ["/", "/Home2"];

const Header = () => {
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [headerColor, setHeaderColor] = useState<string>("#07111D");
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const scrollDirectionAnchor = useRef(0);
  const isLandingPage = landingPaths.includes(location.pathname);

  useEffect(() => {
    const listenScrollEvent = () => {
      const currentScrollY = window.scrollY;
      setHeaderColor(currentScrollY < 70 ? "#07111D" : "#081729b4");

      if (currentScrollY <= 10) {
        setIsHeaderVisible(true);
        scrollDirectionAnchor.current = currentScrollY;
        return;
      }

      const scrollDelta = currentScrollY - scrollDirectionAnchor.current;
      if (Math.abs(scrollDelta) >= 4) {
        setIsHeaderVisible(scrollDelta < 0);
        scrollDirectionAnchor.current = currentScrollY;
      }
    };

    window.addEventListener("scroll", listenScrollEvent, { passive: true });
    return () => window.removeEventListener("scroll", listenScrollEvent);
  }, []);

  const hasSolidSurface = !isLandingPage || Boolean(headerColor);

  return (
    <>
      <Flex
        as="header"
        id="header"
        align="center"
        justify="space-between"
        width="100%"
        bg={
          isLandingPage
            ? headerColor || "transparent"
            : "#07111D"
        }
        backgroundImage={
          isLandingPage && !headerColor
            ? "linear-gradient(180deg, rgba(3, 17, 29, 0.58) 0%, rgba(3, 17, 29, 0) 100%)"
            : "none"
        }
        backdropFilter="saturate(150%) blur(16px)"
        borderBottom={
          hasSolidSurface
            ? "1px solid rgba(255, 255, 255, 0.10)"
            : "1px solid transparent"
        }
        boxShadow={
          hasSolidSurface ? "0 12px 32px rgba(0, 0, 0, 0.18)" : "none"
        }
        h={{ base: "5.75em", lg: "94px" }}
        p={{
          base: "0 0.75em",
          sm: "0.75em 1em",
          md: "0.75em 0.85em",
          lg: "0 4.5em 0 1.5em",
          "2xl": "0 7.5em 0 4em",
        }}
        zIndex="5"
        top="0"
        position="sticky"
        transform={isHeaderVisible ? "translateY(0)" : "translateY(-100%)"}
        transition="transform 950ms ease, background-color 280ms ease, box-shadow 280ms ease, border-color 280ms ease"
      >
        <Flex
          as={NavLink}
          to="/"
          aria-label="Arena E-Sports — página inicial"
          align="center"
          height={{ base: "3em", md: "4em" }}
          flexShrink={0}
          borderRadius="md"
          transition="transform 180ms ease"
          _hover={{ transform: "translateY(-1px)" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "yellow.300" }}
        >
          <Image
            height={{ base: "2.75em", sm: "3em", md: "3.5em", lg: "4em" }}
            src={CoritibaLogoNotWhite}
            alt="Arena E-Sports"
            objectFit="contain"
            borderRadius="sm"
            filter="drop-shadow(0 3px 10px rgba(0, 0, 0, 0.18))"
          />
        </Flex>

        <Flex
          as="nav"
          aria-label="Navegação principal"
          align="center"
          justify="flex-end"
          flex="1"
          minW={0}
          ml={{ xl: 6 }}
          gap={{ xl: 2, "2xl": 4 }}
          display={{ base: "none", xl: "flex" }}
        >
          {navLinks.map((link) => (
            <Box
              key={link.name}
              as={NavLink}
              to={link.path}
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
              whiteSpace="nowrap"
              color="whiteAlpha.900"
              textDecoration="none"
              transition="color 220ms ease, background-color 220ms ease"
              position="relative"
              borderRadius="md"
              minH="2.75rem"
              px={{ xl: 2.5, "2xl": 3 }}
              py={2}
              _after={{
                content: '""',
                position: "absolute",
                left: "50%",
                bottom: "0.35rem",
                width: "0",
                height: "2px",
                borderRadius: "full",
                bg: "yellow.300",
                transform: "translateX(-50%)",
                transition: "width 220ms ease",
              }}
              _hover={{
                color: "yellow.200",
                bg: "whiteAlpha.50",
                textDecoration: "none",
                "&::after": {
                  width: "calc(100% - 1.5rem)",
                },
              }}
              _focusVisible={{
                outline: "2px solid",
                outlineColor: "yellow.300",
                outlineOffset: "2px",
              }}
              sx={{
                '&[aria-current="page"]': {
                  color: theme.colors.yellow[300],
                  backgroundColor: "rgba(255, 255, 255, 0.045)",
                },
                '&[aria-current="page"]::after': {
                  width: "calc(100% - 1.5rem)",
                },
              }}
            >
              <Heading
                size="xs"
                fontWeight="600"
                letterSpacing="0.035em"
                textTransform="uppercase"
              >
                {link.name}
              </Heading>
            </Box>
          ))}

          <StoreButton />

          <Box
            flexShrink={0}
            sx={{
              "& a": {
                borderRadius: "9999px",
                transition:
                  "background-color 180ms ease, color 180ms ease, transform 180ms ease",
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  color: theme.colors.yellow[300],
                  transform: "translateY(-1px)",
                },
              },
            }}
          >
            <SocialMedia iconColor="white" />
          </Box>
        </Flex>

        <IconButton
          aria-label="Abrir menu"
          onClick={onOpen}
          icon={<HiMenu size="1.6em" />}
          size="lg"
          variant="ghost"
          color="white"
          borderRadius="full"
          border="1px solid"
          borderColor="whiteAlpha.300"
          display={{ base: "flex", xl: "none" }}
          _hover={{ color: "yellow.300", bg: "whiteAlpha.200" }}
          _active={{ bg: "whiteAlpha.300" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "yellow.300" }}
        />
      </Flex>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <DrawerContent
          maxW={{ base: "82vw", sm: "380px" }}
          bg="blue.900"
          borderLeft="1px solid rgba(255, 255, 255, 0.12)"
          boxShadow="-24px 0 64px rgba(0, 0, 0, 0.35)"
        >
          <DrawerCloseButton
            color="whiteAlpha.800"
            top={5}
            right={5}
            borderRadius="full"
            _hover={{ color: "yellow.300", bg: "whiteAlpha.200" }}
          />

          <DrawerBody
            bgGradient="linear(to-b, blue.900, #07111D)"
            px={{ base: 5, sm: 7 }}
            pt={16}
            pb={6}
          >
            <Grid templateColumns="1fr" gap={2}>
              {navLinks.map((link) => (
                <GridItem key={link.name}>
                  <Box
                    as={NavLink}
                    to={link.path}
                    width="100%"
                    minH="3.25rem"
                    display="flex"
                    alignItems="center"
                    justifyContent="flex-start"
                    px={4}
                    borderRadius="lg"
                    border="1px solid transparent"
                    color="whiteAlpha.900"
                    textDecoration="none"
                    transition="color 220ms ease, background-color 220ms ease, transform 220ms ease, border-color 220ms ease"
                    _hover={{
                      color: "yellow.200",
                      bg: "whiteAlpha.100",
                      textDecoration: "none",
                      transform: "translateX(3px)",
                    }}
                    _focusVisible={{
                      outline: "2px solid",
                      outlineColor: "yellow.300",
                    }}
                    sx={{
                      '&[aria-current="page"]': {
                        color: theme.colors.yellow[300],
                        backgroundColor: "rgba(255, 221, 50, 0.08)",
                        borderColor: "rgba(255, 221, 50, 0.22)",
                        boxShadow: `inset 3px 0 0 ${theme.colors.yellow[400]}`,
                      },
                    }}
                    onClick={onClose}
                  >
                    <Heading
                      size="sm"
                      fontWeight="600"
                      letterSpacing="0.015em"
                    >
                      {link.name}
                    </Heading>
                  </Box>
                </GridItem>
              ))}

              <GridItem pt={3}>
                <StoreButton />
              </GridItem>

              <GridItem pt={2}>
                <SocialMedia iconColor="white" />
              </GridItem>
            </Grid>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default Header;
