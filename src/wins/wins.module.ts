import { Module } from "@nestjs/common";
import { WinsService } from "./wins.service";
import { PrismaModule } from "src/prisma/prisma.module";
import { WinsController } from "./wins.controller";


@Module({
    imports: [PrismaModule],
  controllers: [WinsController],
    providers: [WinsService]
})

export class WinsModule {}