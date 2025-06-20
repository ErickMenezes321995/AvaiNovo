import { Link, Box, Flex } from "@chakra-ui/react";
import { FiInstagram, FiTwitch, FiTwitter } from "react-icons/fi";
import AvatarLogin from "../Header/AvatarLogin";

const socialLinks = [
  {
    name: "Twitter",
    path: "https://x.com/avaiesports_gg",
    icon: <FiTwitter size="1.5em" />,
  },
  {
    name: "Twitch",
    path: "https://www.twitch.tv/avaiesports_gg",
    icon: <FiTwitch size="1.5em" />,
  },
  {
    name: "Instagram",
    path: "https://www.instagram.com/avaiesports_gg/#",
    icon: <FiInstagram size="1.5em" />,
  },
];

const SocialMedia = ({ iconColor, isFooter = false }: any) => {
  const getIconColor = (color: string) => {
    switch (color) {
      case "green":
        return "brand.500";
      case "white":
        return "neutral.white";
      default:
        return "brand.500";
    }
  };

  return (
    <Flex
      direction={{ base: "column-reverse", md: "row" }} 
      align="center"
      justify="center"
    >
      <Flex>
        {socialLinks.map((link) => (
          <Link
            href={link.path}
            isExternal
            key={link.name}
            color={getIconColor(iconColor)}
            margin="0 0.25em"
            padding="0.5em"
          >
            {link.icon}
          </Link>
        ))}
      </Flex>

      {!isFooter && (
        <Box sx={{ marginLeft: { base: "0px", md: "20px" } }}>
          <AvatarLogin />
        </Box>
      )}
    </Flex>
  );
};

export default SocialMedia;
