// app/(drawer)/_layout.tsx
import { Drawer } from 'expo-router/drawer';

export default function DrawerLayout() {
  return (
    <Drawer>
      <Drawer.Screen
        name="Steps"
        options={{
          drawerLabel: "Steps",
        }}
      />
    </Drawer>
  );
}
