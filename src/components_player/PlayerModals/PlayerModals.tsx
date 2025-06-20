// components/PlayerModals.tsx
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
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";

export function EditPlayerModal({
  isOpen,
  onClose,
  selectedPlayer,
  setSelectedPlayer,
  handleSave,
  onDeleteAlertOpen,
}: any) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Editar Jogador 
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          {['nickname', 'role', 'position', 'user_id', 'team_id'].map((field) => (
            <FormControl mb={4} key={field}>
              <FormLabel>{field.replace('_', ' ').toUpperCase()}</FormLabel>
              <Input
                type={field.includes("id") ? "number" : "text"}
                value={selectedPlayer?.[field] ?? ""}
                placeholder={field === "team_id" ? "Pode ser vazio" : ""}
                onChange={(e) =>
                  setSelectedPlayer((prev: any) =>
                    prev ? { ...prev, [field]: field.includes("id") ? (e.target.value ? Number(e.target.value) : null) : e.target.value } : null
                  )
                }
              />
            </FormControl>
          ))}
        </ModalBody>
        <ModalFooter gap={3}>
          <Button colorScheme="yellow" onClick={handleSave}>Salvar</Button>
          <Button colorScheme="red" onClick={onDeleteAlertOpen}>Deletar Jogador</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function AddPlayerModal({
  isOpen,
  onClose,
  newPlayer,
  setNewPlayer,
  handleAddSave,
}: any) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent borderRadius="lg" p={4}>
        <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
          Adicionar 
        </ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody mt={4}>
          {['nickname', 'role', 'position', 'user_id', 'team_id'].map((field) => (
            <FormControl mb={4} key={field}>
              <FormLabel>{field.replace('_', ' ').toUpperCase()}</FormLabel>
              <Input
                type={field.includes("id") ? "number" : "text"}
                value={newPlayer?.[field] ?? ""}
                placeholder={field === "team_id" ? "Pode ser vazio" : ""}
                onChange={(e) =>
                  setNewPlayer((prev: any) => ({
                    ...prev,
                    [field]: field.includes("id") ? (e.target.value ? Number(e.target.value) : null) : e.target.value,
                  }))
                }
              />
            </FormControl>
          ))}
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="yellow" onClick={handleAddSave}>Adicionar</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function DeletePlayerAlert({
  isOpen,
  onClose,
  cancelRef,
  handleDelete,
}: any) {
  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
      <AlertDialogOverlay>
        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Confirmar Exclusão</AlertDialogHeader>
          <AlertDialogBody>
            Tem certeza que deseja excluir este Jogador? Essa ação não pode ser desfeita.
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button colorScheme="yellow" ref={cancelRef} onClick={onClose}>Cancelar</Button>
            <Button colorScheme="red" ml={3} onClick={async () => { await handleDelete(); onClose(); }}>Deletar</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
