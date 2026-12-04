import { Badge, Icon, Text } from "@chakra-ui/react";
import { FiShield } from "react-icons/fi";

interface FederationNameChipProps {
  name: string;
}

const FederationNameChip = ({ name }: FederationNameChipProps) => (
  <Badge
    alignSelf="flex-start"
    display="inline-flex"
    alignItems="center"
    gap={1.5}
    minW={0}
    maxW="100%"
    px={2.5}
    py={1}
    color="#FEE460"
    bg="rgba(234, 197, 62, 0.08)"
    border="1px solid rgba(234, 197, 62, 0.24)"
    borderRadius="full"
    fontSize="xs"
    fontWeight="600"
    textTransform="none"
    aria-label={`Federação: ${name}`}
  >
    <Icon as={FiShield} boxSize="0.8rem" flexShrink={0} color="#EAC53E" />
    <Text as="span" flexShrink={0} color="#EAC53E">
      Federação
    </Text>
    <Text
      as="span"
      minW={0}
      overflow="hidden"
      textOverflow="ellipsis"
      whiteSpace="nowrap"
      color="#F4F7FA"
      title={name}
    >
      {name}
    </Text>
  </Badge>
);

export default FederationNameChip;
