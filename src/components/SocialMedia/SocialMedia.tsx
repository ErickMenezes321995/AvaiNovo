import { Box, Flex } from "@chakra-ui/react";
import { FiInstagram, FiTwitch, FiTwitter } from "react-icons/fi";
import AvatarLogin from "../Header/AvatarLogin";

const socialLinks = [
  {
    name: "Twitter",
    icon: <FiTwitter size="1.5em" aria-hidden="true" />,
  },
  {
    name: "Twitch",
    icon: <FiTwitch size="1.5em" aria-hidden="true" />,
  },
  {
    name: "Instagram",
    icon: <FiInstagram size="1.5em" aria-hidden="true" />,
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
          <Box
            as="span"
            role="img"
            aria-label={link.name}
            key={link.name}
            color={getIconColor(iconColor)}
            margin="0 0.25em"
            padding="0.5em"
            display="inline-flex"
          >
            {link.icon}
          </Box>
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
