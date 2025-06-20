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
        _hover={{ textDecoration: "none" }}
      >
        Loja
      </Button>
    </HStack>
  );
};

export default StoreAndAuthButton;
