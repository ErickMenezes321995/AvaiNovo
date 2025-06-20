import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  Checkbox,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";

export function EditTimerModal({
  isOpen,
  onClose,
  selectedPlayer,
  setSelectedPlayer,
  handleSave,
  onDeleteAlertOpen,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedPlayer: any;
  setSelectedPlayer: React.Dispatch<React.SetStateAction<any>>;
  handleSave: () => Promise<void>;
  onDeleteAlertOpen: () => void;
}) {
  if (!selectedPlayer) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Editar Time
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          <FormControl mb={4}>
            <FormLabel>NOME</FormLabel>
            <Input
              type="text"
              value={selectedPlayer.name || ""}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({ ...prev, name: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>LOGO (URL)</FormLabel>
            <Input
              type="text"
              value={selectedPlayer.logo || ""}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({ ...prev, logo: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>CAPITÃO ID</FormLabel>
            <Input
              type="number"
              value={selectedPlayer.captain_id || ""}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({
                  ...prev,
                  captain_id: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <Checkbox
              isChecked={selectedPlayer.active || false}
              onChange={(e) =>
                setSelectedPlayer((prev: any) => ({ ...prev, active: e.target.checked }))
              }
            >
              Ativo
            </Checkbox>
          </FormControl>
        </ModalBody>
        <ModalFooter gap={3}>
          <Button colorScheme="yellow" onClick={handleSave}>
            Salvar
          </Button>
          <Button colorScheme="red" onClick={onDeleteAlertOpen}>
            Deletar Time
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function AddTimerModal({
  isOpen,
  onClose,
  newPlayer,
  setNewPlayer,
  handleAddSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  newPlayer: any;
  setNewPlayer: React.Dispatch<React.SetStateAction<any>>;
  handleAddSave: () => Promise<void>;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Adicionar Time
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          <FormControl mb={4}>
            <FormLabel>NOME</FormLabel>
            <Input
              type="text"
              value={newPlayer.name || ""}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({ ...prev, name: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>LOGO (URL)</FormLabel>
            <Input
              type="text"
              value={newPlayer.logo || ""}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({ ...prev, logo: e.target.value }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>CAPITÃO ID</FormLabel>
            <Input
              type="number"
              value={newPlayer.captain_id || ""}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({
                  ...prev,
                  captain_id: e.target.value ? Number(e.target.value) : null,
                }))
              }
            />
          </FormControl>
          <FormControl mb={4}>
            <Checkbox
              isChecked={newPlayer.active || false}
              onChange={(e) =>
                setNewPlayer((prev: any) => ({ ...prev, active: e.target.checked }))
              }
            >
              Ativo
            </Checkbox>
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="yellow" onClick={handleAddSave}>
            Adicionar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function DeleteTimerAlert({
  isOpen,
  onClose,
  cancelRef,
  handleDelete,
}: {
  isOpen: boolean;
  onClose: () => void;
  cancelRef: React.RefObject<any>;
  handleDelete: () => Promise<void>;
}) {
  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose} isCentered>
      <AlertDialogOverlay>
        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            Confirmar Exclusão
          </AlertDialogHeader>
          <AlertDialogBody>
            Tem certeza que deseja excluir este Time? Essa ação não pode ser desfeita.
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button colorScheme="yellow" ref={cancelRef} onClick={onClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="red"
              ml={3}
              onClick={async () => {
                await handleDelete();
                onClose();
              }}
            >
              Deletar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
