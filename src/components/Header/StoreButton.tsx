import {
  Button,
  HStack,
  Link,
} from "@chakra-ui/react";
import { HiShoppingCart } from "react-icons/hi";


const StoreAndAuthButton = () => {

  return (
    <HStack spacing={{ base: 2, md: 4 }}>
      <Button
        as={Link}
        leftIcon={<HiShoppingCart />}
        variant="outline"
        href="https://www.lojaleaodailha.com.br/"
        isExternal
        fontSize={{ base: "sm", md: "md" }}
        fontWeight="600"
        borderRadius="full"
        px={5}
        _hover={{
          bg: "rgba(255, 221, 50, 0.12)",
          borderColor: "yellow.300",
          color: "yellow.300",
          textDecoration: "none",
          transform: "translateY(-1px)",
        }}
        transition="all 180ms ease"
      >
        Loja
      </Button>
    </HStack>
  );
};

export default StoreAndAuthButton;
