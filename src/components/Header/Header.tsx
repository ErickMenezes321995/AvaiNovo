import {
  Grid,
  GridItem,
  Drawer,
  DrawerBody,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  Flex,
  IconButton,
  Box,
  Heading,
  Image,
} from "@chakra-ui/react";
import { NavLink, useLocation } from "react-router-dom";
import { HiMenu } from "react-icons/hi";
import { theme } from "../../utils/theme";
import StoreButton from "./StoreButton";
import SocialMedia from "../SocialMedia/SocialMedia";
import AvatarLogin from "../Header/AvatarLogin";
import { useEffect, useState } from "react";

const CoritibaLogoNotWhite = require("../../assets/logo-avai-256.png");


const navLinks = [
  {
    name: "Portal",
    path: "/",
  },
  {
    name: "Sobre",
    path: "/sobre",
  },
  // {
  //   name: "Time",
  //   path: "/team",
  // },
  {
    name: "Notícias",
    path: "/noticias",
  },
  {
    name: "Parceiros",
    path: "/patrocinadores-parceiros",
  },
  {
    name: "O que é E-Sports?",
    path: "/e-sports",
  },
  {
    name: "Fale conosco",
    path: "/contato",
  },
];

const Header = () => {
  let location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [headerColor, setHeaderColor] = useState<string>();
  const activeStyleMobile = {
    color: theme.colors.yellow[400],
  };
  const activeStyle = {
    borderBottom: `3px solid ${theme.colors.yellow[400]}`,
  };
  const defaultStyle = {
    height: "100%",
    display: "flex",
    alignItems: "center",
  };

  useEffect(() => {
    window.addEventListener("scroll", listenScrollEvent);
    return () => {
      window.removeEventListener("scroll", listenScrollEvent);
    };

  }, []);

  const listenScrollEvent = () => {
    if (window.scrollY > 70) {
      setHeaderColor(theme.colors.blue[600]);
    } else {
      setHeaderColor("rgba(41, 5, 247, 0.3)"); //cor 
    }
  };

return (
           <>
            <Flex
              id="header"
              align="center"
              justify="space-between"
             bg={["/", "/Home2"].includes(location.pathname) ? headerColor : "blue.600"}
              h={{ base: "5.75em", lg: "8.25em" }}
              p={{
                base: "0 0.5em",
                sm: "0.75em 1em",
                md: "0.75em 0.85em",
                lg: "0 4.5em 0 1.5em",
                "2xl": "0 7.5em 0 4em",
              }}
              zIndex="5"
              top="0"
              position="sticky"
              transition="background-color 0.5s ease"
            >
              <Flex
                as={NavLink}
                to="/"
                align="center"
                height={{ base: "3em", md: "4em" }}
              >
                <Image
                  height={{ base: "2.75em", sm: "3em", md: "3.5em", lg: "4em" }}
                  src={CoritibaLogoNotWhite}
                />
              </Flex>

              <Flex
                align="center"
                justify="flex-end"
                flex="1"
                minW={0}
                ml={{ xl: 6 }}
                gap={{ xl: 4, "2xl": 6 }}
                display={{ base: "none", xl: "flex" }}
              >
                {navLinks.map((link) => (
                  <Box
                      key={link.name}
                      as={NavLink}
                      to={link.path}
                      flexShrink={0}
                      whiteSpace="nowrap"
                      color="neutral.white"
                      borderBottom="3px solid transparent"
                      paddingBottom="0.5em"
                      __css={{
                        "&:hover": {
                          borderColor: `${theme.colors.yellow[400]}`,
                          color: `${theme.colors.yellow[400]}`,
                        },
                      }}
                      style={({ isActive }: { isActive: boolean }) => ({
                        ...defaultStyle,
                        ...(isActive ? activeStyle : null),
                      })}
                    >
                      <Heading size="xs">{link.name}</Heading>
                    </Box>

                ))}

                <StoreButton />

                <Flex flexDirection="row">
                  <SocialMedia iconColor="white" />
                </Flex>
              </Flex>

              <IconButton
                aria-label="Open Menu"
                onClick={onOpen}
                icon={<HiMenu size="2em" />}
                size="lg"
                variant="ghost"
                colorScheme="blue"
                color="blue.100"
                display={{ base: "flex", xl: "none" }}
              />
            </Flex>

            <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
              <DrawerOverlay />
              <DrawerContent>
                <DrawerCloseButton color="yellow.400" />

                <DrawerBody bg="blue.700">
                  <Grid templateRows="repeat(8, 1fr)" gap="1.5em">
                    {navLinks.map((link) => (
                      <GridItem
                        key={link.name}
                        w="100%"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontWeight="700"
                        color="neutral.white"
                      >
                        <NavLink
                            to={link.path}
                          style={({ isActive }: { isActive: boolean }) => ({
                            ...defaultStyle,
                            ...(isActive ? activeStyle : null),
                          })}


                            onClick={onClose}
                          >
                            <Heading size="xs">{link.name}</Heading>
                          </NavLink>

                      </GridItem>
                    ))}
                      
                    <GridItem
                      w="100%"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <StoreButton />
                    </GridItem>
                    <GridItem
                      w="100%"
                      h="10"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      pt="3em"
                    >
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
